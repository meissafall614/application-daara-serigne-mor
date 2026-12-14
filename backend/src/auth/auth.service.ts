import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { createHash, randomUUID } from 'node:crypto';
import { IsNull, QueryFailedError, Repository } from 'typeorm';
import { RoleName } from '../roles/enums/role-name.enum.js';
import { toUserResponse, UserResponseDto } from '../users/dto/user-response.dto.js';
import { User } from '../users/entities/user.entity.js';
import { UserStatus } from '../users/enums/user-status.enum.js';
import { UsersService } from '../users/users.service.js';
import { ChangePasswordDto, UpdateProfileDto } from './dto/account.dto.js';
import { AuthResponseDto, AuthTokensDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { RefreshToken } from './entities/refresh-token.entity.js';
import type { JwtPayload } from './types/auth.types.js';

const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  private readonly accessSecret: string;
  private readonly refreshSecret: string;
  private readonly accessTtl: string;
  private readonly refreshTtl: string;
  private dummyHash?: Promise<string>;

  constructor(
    config: ConfigService,
    private readonly jwt: JwtService,
    private readonly users: UsersService,
    @InjectRepository(RefreshToken) private readonly refreshTokens: Repository<RefreshToken>,
  ) {
    this.accessSecret = config.getOrThrow<string>('JWT_ACCESS_SECRET');
    this.refreshSecret = config.getOrThrow<string>('JWT_REFRESH_SECRET');
    this.accessTtl = config.get<string>('JWT_ACCESS_TTL', '15m');
    this.refreshTtl = config.get<string>('JWT_REFRESH_TTL', '7d');
  }

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    if (await this.users.findByEmail(dto.email)) {
      throw new ConflictException('Un compte existe déjà avec cette adresse e-mail');
    }

    const passwordHash = await argon2.hash(dto.password); // Argon2id par défaut

    try {
      const user = await this.users.create({
        fullName: dto.fullName,
        email: dto.email,
        passwordHash,
      });
      return await this.buildAuthResponse(user);
    } catch (error) {
      // Deux inscriptions simultanées avec le même e-mail
      if (
        error instanceof QueryFailedError &&
        (error.driverError as { code?: string })?.code === 'ER_DUP_ENTRY'
      ) {
        throw new ConflictException('Un compte existe déjà avec cette adresse e-mail');
      }
      throw error;
    }
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.users.findByEmailWithPassword(dto.email);

    // Vérifie toujours un hash, même si l'utilisateur n'existe pas (temps de réponse constant)
    const hash = user?.passwordHash ?? (await this.getDummyHash());
    const valid = await argon2.verify(hash, dto.password).catch(() => false);

    if (!user || !valid) {
      throw new UnauthorizedException('E-mail ou mot de passe incorrect');
    }
    if (user.status === UserStatus.SUSPENDED) {
      throw new ForbiddenException('Ce compte est suspendu');
    }

    await this.users.markLogin(user.id);
    return this.buildAuthResponse(user);
  }

  async refresh(refreshToken: string): Promise<AuthTokensDto> {
    let payload: { sub: number };
    try {
      payload = await this.jwt.verifyAsync<{ sub: number }>(refreshToken, {
        secret: this.refreshSecret,
        algorithms: ['HS256'],
      });
    } catch {
      throw new UnauthorizedException('Jeton de rafraîchissement invalide ou expiré');
    }

    const stored = await this.refreshTokens.findOne({
      where: { tokenHash: sha256(refreshToken) },
    });
    if (!stored || stored.userId !== payload.sub || stored.expiresAt <= new Date()) {
      throw new UnauthorizedException('Jeton de rafraîchissement invalide ou expiré');
    }

    // Révocation atomique : si le jeton était déjà révoqué, rien n'est modifié.
    const revoked = await this.refreshTokens.update(
      { id: stored.id, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    if (!revoked.affected) {
      // Jeton déjà utilisé : vol possible, on coupe toutes les sessions.
      await this.revokeAllForUser(stored.userId);
      throw new UnauthorizedException('Session expirée, veuillez vous reconnecter');
    }

    const user = await this.users.findById(stored.userId);
    if (!user || user.status === UserStatus.SUSPENDED) {
      throw new UnauthorizedException('Session expirée, veuillez vous reconnecter');
    }
    return this.issueTokens(user);
  }

  /** Idempotent : ne renvoie jamais d'erreur si le jeton est inconnu. */
  async logout(refreshToken: string): Promise<void> {
    await this.refreshTokens.update(
      { tokenHash: sha256(refreshToken), revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
  }

  async me(userId: number): Promise<UserResponseDto> {
    const user = await this.users.findById(userId);
    if (!user) throw new UnauthorizedException();
    return toUserResponse(user);
  }

  async updateProfile(userId: number, dto: UpdateProfileDto): Promise<UserResponseDto> {
    await this.users.updateFullName(userId, dto.fullName);
    return this.me(userId);
  }

  /** Les autres appareils sont déconnectés ; l'appareil courant reçoit de nouveaux jetons. */
  async changePassword(userId: number, dto: ChangePasswordDto): Promise<AuthTokensDto> {
    const user = await this.users.findByIdWithPassword(userId);
    if (!user) throw new UnauthorizedException();

    await this.assertPassword(user, dto.currentPassword);
    if (dto.currentPassword === dto.newPassword) {
      throw new BadRequestException('Le nouveau mot de passe doit être différent de l’ancien');
    }

    await this.users.updatePasswordHash(user.id, await argon2.hash(dto.newPassword));
    await this.revokeAllForUser(user.id);
    return this.issueTokens(user);
  }

  async deleteAccount(userId: number, password: string): Promise<void> {
    const user = await this.users.findByIdWithPassword(userId);
    if (!user) throw new UnauthorizedException();

    if (user.role.name !== RoleName.MEMBER) {
      throw new ForbiddenException(
        'Les comptes du personnel sont supprimés par un administrateur',
      );
    }
    await this.assertPassword(user, password);
    await this.users.deleteById(user.id);
  }

  // ---------------------------------------------------------------- privé

  /** 403 et non 401 : un 401 serait pris pour un jeton expiré par l'application mobile. */
  private async assertPassword(user: User, password: string): Promise<void> {
    const valid = await argon2.verify(user.passwordHash, password).catch(() => false);
    if (!valid) throw new ForbiddenException('Mot de passe incorrect');
  }

  private async buildAuthResponse(user: User): Promise<AuthResponseDto> {
    const tokens = await this.issueTokens(user);
    return {
      user: toUserResponse(user),
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  private async issueTokens(user: User): Promise<AuthTokensDto> {
    const payload: JwtPayload = { sub: user.id, email: user.email, role: user.role.name };

    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.accessSecret,
      algorithm: 'HS256',
      expiresIn: this.accessTtl as JwtSignOptions['expiresIn'],
    });

    // jti : garantit un jeton unique même si deux sont émis dans la même seconde
    const refreshToken = await this.jwt.signAsync(
      { sub: user.id, jti: randomUUID() },
      {
        secret: this.refreshSecret,
        algorithm: 'HS256',
        expiresIn: this.refreshTtl as JwtSignOptions['expiresIn'],
      },
    );

    const { exp } = this.jwt.decode<{ exp: number }>(refreshToken);
    await this.refreshTokens.save(
      this.refreshTokens.create({
        userId: user.id,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(exp * 1000),
      }),
    );

    return { accessToken, refreshToken };
  }

  private revokeAllForUser(userId: number) {
    return this.refreshTokens.update({ userId, revokedAt: IsNull() }, { revokedAt: new Date() });
  }

  private getDummyHash(): Promise<string> {
    return (this.dummyHash ??= argon2.hash('mot-de-passe-factice-anti-timing'));
  }
}
