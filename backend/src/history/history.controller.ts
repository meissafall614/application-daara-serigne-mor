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
import { ListHistoryQueryDto, RecordViewDto } from './dto/history.dto.js';
import { HistoryService } from './history.service.js';

@ApiTags('History')
@ApiBearerAuth()
@SkipAudit()
@Controller('history')
export class HistoryController {
  constructor(private readonly history: HistoryService) {}

  @Get()
  @ApiOperation({ summary: 'Mon historique de consultation, du plus récent au plus ancien' })
  list(@CurrentUser() user: AuthUser, @Query() query: ListHistoryQueryDto) {
    return this.history.list(user.id, query);
  }

  @HttpCode(204)
  @Post()
  @ApiOperation({ summary: 'Enregistrer la consultation d’une brochure ou d’une vidéo' })
  async record(@CurrentUser() user: AuthUser, @Body() dto: RecordViewDto): Promise<void> {
    await this.history.record(user.id, dto.type, dto.targetId);
  }

  @HttpCode(204)
  @Delete()
  @ApiOperation({ summary: 'Vider tout mon historique' })
  async clear(@CurrentUser() user: AuthUser): Promise<void> {
    await this.history.clear(user.id);
  }

  @HttpCode(204)
  @Delete(':type/:targetId')
  @ApiOperation({ summary: 'Retirer un élément de mon historique' })
  async removeOne(
    @CurrentUser() user: AuthUser,
    @Param('type', new ParseEnumPipe(ContentType)) type: ContentType,
    @Param('targetId', ParseIntPipe) targetId: number,
  ): Promise<void> {
    await this.history.removeOne(user.id, type, targetId);
  }
}
