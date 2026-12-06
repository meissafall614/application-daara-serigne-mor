import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import type { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { StatusOnlyDto } from '../common/dto/change-status.dto.js';
import { PublicationStatus } from '../common/enums/publication-status.enum.js';
import { canEditContent, getRequiredPermission } from '../common/workflow/publication-workflow.js';
import { MediaKind } from '../media/enums/media.enums.js';
import { MediaService } from '../media/media.service.js';
import { PermissionsService } from '../permissions/permissions.service.js';
import { BIOGRAPHY_PERMISSIONS } from './biography.permissions.js';
import { CreateSectionDto } from './dto/create-section.dto.js';
import { ListSectionsQueryDto, ListSectionsStaffQueryDto } from './dto/list-sections-query.dto.js';
import { toPublicSection, toStaffSection } from './dto/section-response.dto.js';
import { UpdateSectionDto } from './dto/update-section.dto.js';
import { BiographySection } from './entities/biography-section.entity.js';

@Injectable()
export class BiographyService {
  constructor(
    @InjectRepository(BiographySection) private readonly repo: Repository<BiographySection>,
    private readonly dataSource: DataSource,
    private readonly media: MediaService,
    private readonly permissions: PermissionsService,
  ) {}

  // ------------------------------------------------------------ lecture publique

  async listPublic(query: ListSectionsQueryDto) {
    const sections = await this.repo.find({
      where: {
        status: PublicationStatus.PUBLISHED,
        ...(query.type ? { sectionType: query.type } : {}),
      },
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
    return sections.map(toPublicSection);
  }

  async getPublic(id: number) {
    const section = await this.repo.findOneBy({ id, status: PublicationStatus.PUBLISHED });
    if (!section) throw new NotFoundException('Section introuvable');
    return toPublicSection(section);
  }

  // ------------------------------------------------------------ lecture personnel

  async listStaff(query: ListSectionsStaffQueryDto) {
    const sections = await this.repo.find({
      where: {
        ...(query.status ? { status: query.status } : {}),
        ...(query.type ? { sectionType: query.type } : {}),
      },
      order: { sortOrder: 'ASC', id: 'ASC' },
    });
    return sections.map(toStaffSection);
  }

  async getStaff(id: number) {
    return toStaffSection(await this.getOrFail(id));
  }

  // ------------------------------------------------------------ écriture

  async create(actor: AuthUser, dto: CreateSectionDto) {
    if (dto.imageId) await this.media.assertKind(dto.imageId, MediaKind.IMAGE);

    const { max } = (await this.repo
      .createQueryBuilder('s')
      .select('COALESCE(MAX(s.sortOrder), 0)', 'max')
      .getRawOne<{ max: string }>())!;

    const saved = await this.repo.save(
      this.repo.create({
        sectionType: dto.sectionType,
        title: { fr: dto.title.fr, ar: dto.title.ar, wo: dto.title.wo },
        body: { fr: dto.body.fr, ar: dto.body.ar, wo: dto.body.wo },
        imageId: dto.imageId ?? null,
        year: dto.year ?? null,
        sortOrder: Number(max) + 1,
        status: PublicationStatus.DRAFT,
        createdById: actor.id,
      }),
    );
    return this.getStaff(saved.id);
  }

  /** `title` et `body` remplacent l'objet complet : renvoyez toutes les langues à conserver. */
  async update(actor: AuthUser, id: number, dto: UpdateSectionDto) {
    const section = await this.getOrFail(id);

    const held = await this.permissions.getCodesForRole(actor.role);
    if (!canEditContent(section.status, held, BIOGRAPHY_PERMISSIONS)) {
      throw new ForbiddenException(
        'Cette section est publiée ou archivée : seul un responsable pouvant publier peut la modifier',
      );
    }

    const changes: QueryDeepPartialEntity<BiographySection> = {};
    if (dto.sectionType !== undefined && dto.sectionType !== null) changes.sectionType = dto.sectionType;
    if (dto.title !== undefined && dto.title !== null) {
      changes.title = { fr: dto.title.fr, ar: dto.title.ar, wo: dto.title.wo };
    }
    if (dto.body !== undefined && dto.body !== null) {
      changes.body = { fr: dto.body.fr, ar: dto.body.ar, wo: dto.body.wo };
    }
    if (dto.year !== undefined) changes.year = dto.year ?? null;
    if (dto.imageId !== undefined) {
      if (dto.imageId) await this.media.assertKind(dto.imageId, MediaKind.IMAGE);
      changes.imageId = dto.imageId ?? null;
    }

    if (Object.keys(changes).length) {
      await this.repo.update({ id }, changes);
      await this.media.refreshVisibility([section.imageId, dto.imageId]);
    }
    return this.getStaff(id);
  }

  async changeStatus(actor: AuthUser, id: number, dto: StatusOnlyDto) {
    const section = await this.getOrFail(id);
    if (section.status === dto.status) return toStaffSection(section);

    const required = getRequiredPermission(section.status, dto.status, BIOGRAPHY_PERMISSIONS);
    if (!required) {
      throw new BadRequestException(`Transition impossible : ${section.status} → ${dto.status}`);
    }
    const held = await this.permissions.getCodesForRole(actor.role);
    if (!held.has(required)) {
      throw new ForbiddenException("Vous n'avez pas la permission d'effectuer ce changement de statut");
    }

    await this.repo.update({ id }, { status: dto.status });
    await this.media.refreshVisibility([section.imageId]);
    return this.getStaff(id);
  }

  /** La liste fournie doit contenir exactement toutes les sections existantes. */
  async reorder(ids: number[]) {
    const existing = await this.repo.find({ select: { id: true } });
    const known = new Set(existing.map((s) => s.id));
    if (ids.length !== known.size || ids.some((id) => !known.has(id))) {
      throw new BadRequestException('La liste doit contenir toutes les sections, sans doublon');
    }

    await this.dataSource.transaction(async (em) => {
      for (const [index, id] of ids.entries()) {
        await em.update(BiographySection, { id }, { sortOrder: index + 1 });
      }
    });
    return this.listStaff({});
  }

  async remove(id: number): Promise<void> {
    const section = await this.getOrFail(id);
    if (section.status === PublicationStatus.PUBLISHED) {
      throw new ConflictException('Archivez ou dépubliez la section avant de la supprimer');
    }
    await this.repo.softDelete({ id });
  }

  // ------------------------------------------------------------ privé

  private async getOrFail(id: number): Promise<BiographySection> {
    const section = await this.repo.findOneBy({ id });
    if (!section) throw new NotFoundException('Section introuvable');
    return section;
  }
}
