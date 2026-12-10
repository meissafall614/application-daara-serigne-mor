import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { colors, radius, spacing } from '@/theme';
import type { PrayerName } from '@/types/api';

type Props = {
  prayer: PrayerName;
  time: string; // HH:mm
  /** Prochaine prière : mise en avant. */
  isNext?: boolean;
  /** Prière déjà passée aujourd'hui : atténuée. */
  isPast?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function PrayerCard({ prayer, time, isNext = false, isPast = false, style }: Props) {
  const { t } = useTranslation();
  const muted = isPast && !isNext;

  return (
    <View
      style={[styles.row, isNext && styles.next, style]}
      accessibilityLabel={`${t(`prayers.${prayer}`)} ${time}`}
    >
      <View style={[styles.icon, isNext && styles.iconNext]}>
        <Ionicons name="time-outline" size={20} color={isNext ? colors.white : colors.primary} />
      </View>

      <View style={styles.name}>
        <AppText variant="subtitle" weight={isNext ? 'bold' : 'semibold'} color={muted ? colors.textSecondary : colors.text}>
          {t(`prayers.${prayer}`)}
        </AppText>
        {isNext && <Chip label={t('prayers.next')} tone="primary" />}
      </View>

      <AppText
        variant="title"
        weight="bold"
        color={muted ? colors.textSecondary : colors.primaryDark}
        style={styles.time}
      >
        {time}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
  },
  next: { backgroundColor: colors.primaryLight, borderColor: colors.primary },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconNext: { backgroundColor: colors.primary },
  name: { flex: 1, gap: 2 },
  time: { fontVariant: ['tabular-nums'] },
});
