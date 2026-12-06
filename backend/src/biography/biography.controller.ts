import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { StatusOnlyDto } from '../common/dto/change-status.dto.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { BiographyService } from './biography.service.js';
import { CreateSectionDto } from './dto/create-section.dto.js';
import { ListSectionsQueryDto, ListSectionsStaffQueryDto } from './dto/list-sections-query.dto.js';
import { ReorderSectionsDto } from './dto/reorder-sections.dto.js';
import { UpdateSectionDto } from './dto/update-section.dto.js';

@ApiTags('Biography')
@Controller('biography')
export class BiographyController {
  constructor(private readonly biography: BiographyService) {}

  // ---------------- public (mobile)

  @Public()
  @Get()
  @ApiOperation({ summary: 'Sections publiées, dans l’ordre d’affichage (?type=...)' })
  list(@Query() query: ListSectionsQueryDto) {
    return this.biography.listPublic(query);
  }

  // ---------------- personnel (déclaré avant :id)

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage')
  @ApiOperation({ summary: 'Back-office : toutes les sections, filtres statut et type' })
  listStaff(@Query() query: ListSectionsStaffQueryDto) {
    return this.biography.listStaff(query);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage/:id')
  getStaff(@Param('id', ParseIntPipe) id: number) {
    return this.biography.getStaff(id);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BIOGRAPHY_PUBLISH)
  @Put('order')
  @ApiOperation({ summary: 'Réordonner les sections (réservé à ceux qui peuvent publier)' })
  reorder(@Body() dto: ReorderSectionsDto) {
    return this.biography.reorder(dto.ids);
  }

  // ---------------- public (suite)

  @Public()
  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.biography.getPublic(id);
  }

  // ---------------- écriture

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BIOGRAPHY_CREATE)
  @Post()
  @ApiOperation({ summary: 'Créer une section (toujours en brouillon, ajoutée en fin de liste)' })
  create(@CurrentUser() actor: AuthUser, @Body() dto: CreateSectionDto) {
    return this.biography.create(actor, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BIOGRAPHY_UPDATE)
  @Patch(':id')
  update(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSectionDto,
  ) {
    return this.biography.update(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BIOGRAPHY_UPDATE)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Changer le statut (la permission exigée dépend de la transition)' })
  changeStatus(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: StatusOnlyDto,
  ) {
    return this.biography.changeStatus(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BIOGRAPHY_DELETE)
  @HttpCode(204)
  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.biography.remove(id);
  }
}
