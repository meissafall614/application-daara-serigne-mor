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
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Public } from '../auth/decorators/public.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { ChangeStatusDto } from '../common/dto/change-status.dto.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { CreateVideoDto } from './dto/create-video.dto.js';
import { ListVideosQueryDto, ListVideosStaffQueryDto } from './dto/list-videos-query.dto.js';
import { UpdateVideoDto } from './dto/update-video.dto.js';
import { VideosService } from './videos.service.js';

@ApiTags('Videos')
@Controller('videos')
export class VideosController {
  constructor(private readonly videos: VideosService) {}

  // ---------------- public (mobile)

  @Public()
  @Get()
  @ApiOperation({ summary: 'Vidéothèque : vidéos publiées (recherche, catégorie, langue)' })
  list(@Query() query: ListVideosQueryDto) {
    return this.videos.listPublic(query);
  }

  // ---------------- personnel (déclaré avant :id)

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage')
  @ApiOperation({ summary: 'Back-office : toutes les vidéos, filtre par statut' })
  listStaff(@Query() query: ListVideosStaffQueryDto) {
    return this.videos.listStaff(query);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @Get('manage/:id')
  getStaff(@Param('id', ParseIntPipe) id: number) {
    return this.videos.getStaff(id);
  }

  // ---------------- public (suite)

  @Public()
  @Get(':id')
  @ApiOperation({ summary: "Détail d'une vidéo publiée" })
  get(@Param('id', ParseIntPipe) id: number) {
    return this.videos.getPublic(id);
  }

  // ---------------- écriture

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.VIDEO_CREATE)
  @Post()
  @ApiOperation({ summary: 'Créer une vidéo (toujours en brouillon)' })
  create(@CurrentUser() actor: AuthUser, @Body() dto: CreateVideoDto) {
    return this.videos.create(actor, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.VIDEO_UPDATE)
  @Patch(':id')
  update(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateVideoDto,
  ) {
    return this.videos.update(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.VIDEO_UPDATE)
  @Patch(':id/status')
  @ApiOperation({ summary: 'Changer le statut (la permission exigée dépend de la transition)' })
  changeStatus(
    @CurrentUser() actor: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeStatusDto,
  ) {
    return this.videos.changeStatus(actor, id, dto);
  }

  @ApiBearerAuth()
  @RequirePermissions(PermissionCode.VIDEO_DELETE)
  @HttpCode(204)
  @Delete(':id')
  @ApiOperation({ summary: 'Suppression logique (interdite si la vidéo est publiée)' })
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.videos.remove(id);
  }
}
