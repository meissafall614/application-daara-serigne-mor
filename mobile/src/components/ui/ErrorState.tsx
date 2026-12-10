import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { ApiError } from '@/services/http';
import { colors, spacing } from '@/theme';
import { errorMessage } from '@/utils/errors';
import { AppText } from './AppText';
import { SecondaryButton } from './Button';

type Props = {
  error?: unknown;
  message?: string;
  onRetry?: () => void;
};

export function ErrorState({ error, message, onRetry }: Props) {
  const { t } = useTranslation();
  const offline = error instanceof ApiError && error.isNetwork;

  return (
    <View style={styles.center} accessibilityRole="alert">
      <Ionicons
        name={offline ? 'cloud-offline-outline' : 'alert-circle-outline'}
        size={44}
        color={colors.error}
      />
      <AppText color={colors.text} style={styles.text}>
        {message ?? errorMessage(error, t)}
      </AppText>
      {onRetry && <SecondaryButton title={t('common.retry')} onPress={onRetry} />}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  text: { textAlign: 'center' },
});
