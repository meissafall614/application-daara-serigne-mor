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
  Query,
  StreamableFile,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { BrochuresService } from './brochures.service.js';
import { ChangeStatusDto } from './dto/change-status.dto.js';
import { CreateBrochureDto } from './dto/create-brochure.dto.js';
import { ListBrochuresQueryDto, ListBrochuresStaffQueryDto } from './dto/list-brochures-query.dto.js';
import { UpdateBrochureDto } from './dto/update-brochure.dto.js';

@ApiTags('Brochures')
@Controller('brochures')
export class BrochuresController {
  constructor(private readonly brochures: BrochuresService) {}

  // ---------------- public (mobile)

  @Public()
  @Get()
  @ApiOperation({ summary: 'Catalogue : brochures publiées (recherche, catégorie, langue)' })
  list(@Query() query: ListBrochuresQueryDto) {
    return this.brochures.listPublic(query);
  }

  // ---------------- personnel (déclaré avant :id)

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage')
  @ApiOperation({ summary: 'Back-office : toutes les brochures, filtre par statut' })
  listStaff(@Query() query: ListBrochuresStaffQueryDto) {
    return this.brochures.listStaff(query);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage/:id')
  getStaff(@Param('id', ParseIntPipe) id: number) {
    return this.brochures.getStaff(id);
  }

  // ---------------- public (suite)

  @Public()
  @Get(':id')
  @ApiOperation({ summary: "Détail d'une brochure publiée" })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.brochures.getPublic(id);
  }

  @Public()
  @Get(':id/download')
  @ApiOperation({ summary: 'Télécharger le PDF (incrémente le compteur)' })
  download(@Param('id', ParseIntPipe) id: number): Promise<StreamableFile> {
    return this.brochures.download(id);
  }

  // ---------------- écriture

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BROCHURE_CREATE)
  @Post()
  @ApiOperation({ summary: 'Créer une brochure (toujours en brouillon)' })
  create(@CurrentUser() actor: AuthUser, @Body() dto: CreateBrochureDto) {
    return this.brochures.create(actor, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BROCHURE_UPDATE)
  @Patch(':id')
  update(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBrochureDto,
  ) {
    return this.brochures.update(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BROCHURE_UPDATE)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Changer le statut (la permission exigée dépend de la transition)' })
  changeStatus(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeStatusDto,
  ) {
    return this.brochures.changeStatus(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BROCHURE_DELETE)
  @HttpCode(204)
  @Delete(':id')
  @ApiOperation({ summary: 'Suppression logique (interdite si la brochure est publiée)' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.brochures.remove(id);
  }
}
