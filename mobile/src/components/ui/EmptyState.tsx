import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import { AppText } from './AppText';
import { SecondaryButton } from './Button';
import type { IconName } from './icon';

type Props = {
  icon?: IconName;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon = 'albums-outline', title, description, actionLabel, onAction }: Props) {
  const { t } = useTranslation();
  return (
    <View style={styles.center}>
      <Ionicons name={icon} size={44} color={colors.gold} />
      <AppText variant="subtitle" weight="bold" color={colors.primaryDark} style={styles.text}>
        {title ?? t('empty.title')}
      </AppText>
      <AppText color={colors.textSecondary} style={styles.text}>
        {description ?? t('empty.description')}
      </AppText>
      {actionLabel && onAction && <SecondaryButton title={actionLabel} onPress={onAction} />}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.xl },
  text: { textAlign: 'center' },
});
