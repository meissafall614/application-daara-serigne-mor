import { Controller, Get, Param, ParseIntPipe, Res, StreamableFile } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { Public } from '../auth/decorators/public.decorator.js';
import { MediaService } from './media.service.js';

@ApiTags('Files')
@Controller('files')
export class FilesController {
  constructor(private readonly media: MediaService) {}

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Fichier public (couverture ou PDF d’une brochure publiée)' })
  async serve(
    @Param('id', ParseIntPipe) id: number,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const media = await this.media.getPublicOrFail(id);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return this.media.stream(media, 'inline');
  }
}
