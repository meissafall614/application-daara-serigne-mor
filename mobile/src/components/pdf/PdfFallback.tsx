import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/Button';
import { colors, spacing } from '@/theme';

type Props = { localUri: string | null; remoteUrl: string | null };

/** Affiché quand le lecteur intégré n'existe pas (Expo Go) : ouvre le PDF dans une autre application. */
export function PdfFallback({ localUri, remoteUrl }: Props) {
  const { t } = useTranslation();

  const open = async () => {
    try {
      if (localUri && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(localUri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
      } else if (remoteUrl) {
        await Linking.openURL(remoteUrl);
      }
    } catch {
      // ouverture annulée
    }
  };

  return (
    <View style={styles.center}>
      <Ionicons name="document-text-outline" size={56} color={colors.gold} />
      <AppText variant="subtitle" weight="bold" color={colors.primaryDark} style={styles.text}>
        {t('reader.fallbackTitle')}
      </AppText>
      <AppText color={colors.textSecondary} style={styles.text}>
        {t('reader.fallbackText')}
      </AppText>
      <PrimaryButton title={t('reader.openExternal')} onPress={open} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  text: { textAlign: 'center' },
});
