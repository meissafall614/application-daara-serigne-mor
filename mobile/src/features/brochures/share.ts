import { Platform, Share } from 'react-native';
import { mediaUrl } from '@/services/config';
import type { BrochureItem } from '@/types/api';

/** Partage le titre et le lien public du PDF (lisible dans n'importe quel navigateur). */
export async function shareBrochure(brochure: BrochureItem): Promise<void> {
  const url = mediaUrl(brochure.fileUrl);
  try {
    await Share.share(
      Platform.OS === 'ios'
        ? { title: brochure.title, message: brochure.title, url: url ?? undefined }
        : { title: brochure.title, message: url ? `${brochure.title}\n${url}` : brochure.title },
    );
  } catch {
    // partage annulé ou indisponible : rien à faire
  }
}
