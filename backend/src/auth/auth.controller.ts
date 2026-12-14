import { Body, Controller, Get, HttpCode, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { SkipAudit } from '../audit/decorators/skip-audit.decorator.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import { AuthService } from './auth.service.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { Public } from './decorators/public.decorator.js';
import { ChangePasswordDto, DeleteAccountDto, UpdateProfileDto } from './dto/account.dto.js';
import { AuthResponseDto, AuthTokensDto } from './dto/auth-response.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import type { AuthUser } from './types/auth.types.js';

// 10 requêtes par minute et par IP sur les routes sensibles
const STRICT = { default: { limit: 10, ttl: 60_000 } };

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Throttle(STRICT)
  @Post('register')
  @ApiOperation({ summary: 'Créer un compte membre' })
  register(@Body() dto: RegisterDto): Promise<AuthResponseDto> {
    return this.auth.register(dto);
  }

  @Public()
  @Throttle(STRICT)
  @HttpCode(200)
  @Post('login')
  @ApiOperation({ summary: 'Se connecter' })
  login(@Body() dto: LoginDto): Promise<AuthResponseDto> {
    return this.auth.login(dto);
  }

  @SkipAudit()
  @Public()
  @Throttle(STRICT)
  @HttpCode(200)
  @Post('refresh')
  @ApiOperation({ summary: 'Renouveler les jetons (rotation du refresh token)' })
  refresh(@Body() dto: RefreshTokenDto): Promise<AuthTokensDto> {
    return this.auth.refresh(dto.refreshToken);
  }

  @SkipAudit()
  @Public()
  @HttpCode(204)
  @Post('logout')
  @ApiOperation({ summary: 'Se déconnecter (révoque le refresh token)' })
  async logout(@Body() dto: RefreshTokenDto): Promise<void> {
    await this.auth.logout(dto.refreshToken);
  }

  @ApiBearerAuth()
  @Get('me')
  @ApiOperation({ summary: "Profil de l'utilisateur connecté" })
  me(@CurrentUser() user: AuthUser): Promise<UserResponseDto> {
    return this.auth.me(user.id);
  }

  @SkipAudit()
  @ApiBearerAuth()
  @Patch('me')
  @ApiOperation({ summary: 'Modifier mon nom' })
  updateProfile(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto): Promise<UserResponseDto> {
    return this.auth.updateProfile(user.id, dto);
  }

  @SkipAudit()
  @ApiBearerAuth()
  @Throttle(STRICT)
  @HttpCode(200)
  @Post('change-password')
  @ApiOperation({ summary: 'Changer mon mot de passe (déconnecte les autres appareils)' })
  changePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto): Promise<AuthTokensDto> {
    return this.auth.changePassword(user.id, dto);
  }

  @SkipAudit()
  @ApiBearerAuth()
  @Throttle(STRICT)
  @HttpCode(204)
  @Post('delete-account')
  @ApiOperation({ summary: 'Supprimer mon compte (membres uniquement, mot de passe exigé)' })
  async deleteAccount(@CurrentUser() user: AuthUser, @Body() dto: DeleteAccountDto): Promise<void> {
    await this.auth.deleteAccount(user.id, dto.password);
  }
}
