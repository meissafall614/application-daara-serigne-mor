import { Controller, Get, Headers, Param, ParseIntPipe, Res, StreamableFile } from '@nestjs/common';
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
  @ApiOperation({ summary: 'Fichier public (couverture, PDF, vidéo) avec prise en charge de Range' })
  async serve(
    @Param('id', ParseIntPipe) id: number,
    @Headers('range') range: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const media = await this.media.getPublicOrFail(id);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return this.media.streamInline(media, range, res);
  }
}
