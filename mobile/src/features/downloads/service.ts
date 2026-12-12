import { Directory, File, Paths } from 'expo-file-system';
import { mediaUrl } from '@/services/config';
import type { BrochureItem } from '@/types/api';
import { DownloadedBrochure, useDownloadsStore } from './store';

function directory(): Directory {
  const dir = new Directory(Paths.document, 'brochures');
  if (!dir.exists) dir.create({ intermediates: true });
  return dir;
}

export function localFileExists(uri: string): boolean {
  try {
    return new File(uri).exists;
  } catch {
    return false;
  }
}

function removeFile(uri: string | null): void {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // déjà supprimé
  }
}

/** Télécharge le PDF (et la couverture, si possible) dans le stockage permanent de l'application. */
export async function downloadBrochure(brochure: BrochureItem): Promise<DownloadedBrochure> {
  const store = useDownloadsStore.getState();
  if (store.pending[brochure.id]) throw new Error('download-in-progress');

  const pdfUrl = mediaUrl(brochure.downloadUrl);
  if (!pdfUrl) throw new Error('missing-url');

  store.setPending(brochure.id, true);
  const dir = directory();
  const target = new File(dir, `brochure-${brochure.id}.pdf`);

  try {
    if (target.exists) target.delete();
    const pdf = await File.downloadFileAsync(pdfUrl, target);
    if (!pdf.exists || pdf.size < 100) throw new Error('invalid-download');

    // La couverture est un plus : son échec n'empêche pas le téléchargement
    let coverUri: string | null = null;
    const coverUrl = mediaUrl(brochure.coverUrl);
    if (coverUrl) {
      try {
        const cover = new File(dir, `cover-${brochure.id}`);
        if (cover.exists) cover.delete();
        coverUri = (await File.downloadFileAsync(coverUrl, cover)).uri;
      } catch {
        coverUri = null;
      }
    }

    const entry: DownloadedBrochure = {
      id: brochure.id,
      brochure,
      fileUri: pdf.uri,
      coverUri,
      sizeBytes: pdf.size,
      downloadedAt: new Date().toISOString(),
    };
    useDownloadsStore.getState().save(entry);
    return entry;
  } catch (error) {
    removeFile(target.uri);
    throw error;
  } finally {
    useDownloadsStore.getState().setPending(brochure.id, false);
  }
}

export function removeDownload(id: number): void {
  const entry = useDownloadsStore.getState().items[id];
  if (entry) {
    removeFile(entry.fileUri);
    removeFile(entry.coverUri);
  }
  useDownloadsStore.getState().remove(id);
}
