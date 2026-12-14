import { Platform, Share } from 'react-native';

/** Partage un texte et, facultativement, un lien. */
export async function shareContent(options: { title: string; message?: string; url?: string }): Promise<void> {
  const { title, message, url } = options;
  try {
    await Share.share(
      Platform.OS === 'ios'
        ? { title, message: message ?? title, url }
        : { title, message: [message ?? title, url].filter(Boolean).join('\n') },
    );
  } catch {
    // partage annulé ou indisponible
  }
}
