import { MediaKind } from './enums/media.enums.js';

export interface DetectedFile {
  kind: MediaKind;
  mime: string;
  ext: string;
}

export const MAX_BYTES: Record<MediaKind, number> = {
  [MediaKind.PDF]: 25 * 1024 * 1024,
  [MediaKind.IMAGE]: 5 * 1024 * 1024,
  [MediaKind.VIDEO]: 200 * 1024 * 1024,
};

/** Limite appliquée par Multer pendant le transfert (la plus grande de toutes). */
export const MAX_UPLOAD_BYTES = MAX_BYTES[MediaKind.VIDEO];

/** Nombre d'octets lus au début d'un fichier pour l'identifier. */
export const HEAD_BYTES = 16;

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
// Les fichiers HEIC partagent la signature « ftyp » : on n'accepte que les marques vidéo.
const MP4_BRAND = /^(iso.|mp4.|avc1|M4V |qt {2}|dash|MSNV)$/;

export function detectFileType(buf: Buffer): DetectedFile | null {
  if (buf.length >= 5 && buf.subarray(0, 5).toString('latin1') === '%PDF-') {
    return { kind: MediaKind.PDF, mime: 'application/pdf', ext: 'pdf' };
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return { kind: MediaKind.IMAGE, mime: 'image/jpeg', ext: 'jpg' };
  }
  if (buf.length >= 8 && buf.subarray(0, 8).equals(PNG)) {
    return { kind: MediaKind.IMAGE, mime: 'image/png', ext: 'png' };
  }
  if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('latin1') === 'RIFF' &&
    buf.subarray(8, 12).toString('latin1') === 'WEBP'
  ) {
    return { kind: MediaKind.IMAGE, mime: 'image/webp', ext: 'webp' };
  }
  if (
    buf.length >= 12 &&
    buf.subarray(4, 8).toString('latin1') === 'ftyp' &&
    MP4_BRAND.test(buf.subarray(8, 12).toString('latin1'))
  ) {
    return { kind: MediaKind.VIDEO, mime: 'video/mp4', ext: 'mp4' };
  }
  if (buf.length >= 4 && buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) {
    return { kind: MediaKind.VIDEO, mime: 'video/webm', ext: 'webm' };
  }
  return null;
}
