import {
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Post,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import type { AuthUser } from '../auth/types/auth.types.js';
import { RequirePermissions } from '../permissions/decorators/require-permissions.decorator.js';
import { PermissionCode } from '../permissions/permission-code.enum.js';
import { MediaResponse, toMediaResponse } from './dto/media-response.dto.js';
import { MAX_UPLOAD_BYTES } from './file-type.js';
import { MediaService } from './media.service.js';
import { UPLOAD_TMP_DIR } from './upload-tmp.js';

@ApiTags('Media')
@ApiBearerAuth()
@Controller('media')
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Post()
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @ApiOperation({
    summary: 'Téléverser un PDF (25 Mo), une image (5 Mo) ou une vidéo MP4/WebM (200 Mo)',
  })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: UPLOAD_TMP_DIR,
        filename: (_req, _file, cb) => cb(null, randomUUID()),
      }),
      limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
    }),
  )
  async upload(
    @CurrentUser() actor: AuthUser,
    @UploadedFile() file?: Express.Multer.File,
  ): Promise<MediaResponse> {
    return toMediaResponse(await this.media.upload(actor, file));
  }

  @Get(':id/file')
  @RequirePermissions(PermissionCode.BACKOFFICE_ACCESS)
  @ApiOperation({ summary: "Aperçu d'un fichier (y compris privé) pour le back-office" })
  async preview(
    @Param('id', ParseIntPipe) id: number,
    @Headers('range') range: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    return this.media.streamInline(await this.media.getOrFail(id), range, res);
  }
}
