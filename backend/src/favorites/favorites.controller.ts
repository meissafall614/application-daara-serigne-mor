import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SkipAudit } from '../audit/decorators/skip-audit.decorator.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { ContentType } from '../content/content-type.enum.js';
import { AddFavoriteDto, ListFavoritesQueryDto } from './dto/favorites.dto.js';
import { FavoritesService } from './favorites.service.js';

@ApiTags('Favorites')
@ApiBearerAuth()
@SkipAudit()
@Controller('favorites')
export class FavoritesController {
  constructor(private readonly favorites: FavoritesService) {}

  @Get()
  @ApiOperation({ summary: 'Mes favoris avec leur contenu (?type=brochure|video|event)' })
  list(@CurrentUser() user: AuthUser, @Query() query: ListFavoritesQueryDto) {
    return this.favorites.list(user.id, query);
  }

  @Get('ids')
  @ApiOperation({ summary: 'Identifiants favoris par type (pour afficher les cœurs)' })
  ids(@CurrentUser() user: AuthUser) {
    return this.favorites.ids(user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Ajouter un favori (idempotent)' })
  add(@CurrentUser() user: AuthUser, @Body() dto: AddFavoriteDto) {
    return this.favorites.add(user.id, dto.type, dto.targetId);
  }

  @HttpCode(204)
  @Delete(':type/:targetId')
  @ApiOperation({ summary: 'Retirer un favori (idempotent)' })
  async remove(
    @CurrentUser() user: AuthUser,
    @Param('type', new ParseEnumPipe(ContentType)) type: ContentType,
    @Param('targetId', ParseIntPipe) targetId: number,
  ): Promise<void> {
    await this.favorites.remove(user.id, type, targetId);
  }
}
