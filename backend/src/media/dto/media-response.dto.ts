import { MediaFile } from '../entities/media-file.entity.js';

export interface MediaResponse {
  id: number;
  kind: string;
  mimeType: string;
  sizeBytes: number;
  originalName: string;
  visibility: string;
  createdAt: Date;
}

export const toMediaResponse = (m: MediaFile): MediaResponse => ({
  id: m.id,
  kind: m.kind,
  mimeType: m.mimeType,
  sizeBytes: m.sizeBytes,
  originalName: m.originalName,
  visibility: m.visibility,
  createdAt: m.createdAt,
});
