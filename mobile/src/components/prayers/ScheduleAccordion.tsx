import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { colors, spacing } from '@/theme';
import type { PrayerScheduleItem } from '@/types/api';
import { formatDate } from '@/utils/format';

type Props = { schedule: PrayerScheduleItem };

/** Un calendrier : la période en titre, les six horaires au toucher. */
export function ScheduleAccordion({ schedule }: Props) {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(false);

  const period = t('prayers.validity', {
    start: formatDate(schedule.startDate, i18n.language),
    end: formatDate(schedule.endDate, i18n.language),
  });

  return (
    <Card onPress={() => setOpen((value) => !value)} accessibilityLabel={period}>
      <View style={styles.row}>
        <AppText weight="semibold" style={styles.title}>
          {period}
        </AppText>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={colors.textSecondary} />
      </View>

      {open && (
        <View style={styles.times}>
          {schedule.times.map((item) => (
            <View key={item.prayer} style={styles.time}>
              <AppText color={colors.textSecondary}>{t(`prayers.${item.prayer}`)}</AppText>
              <AppText weight="bold" color={colors.primaryDark} style={styles.tabular}>
                {item.time}
              </AppText>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  title: { flex: 1 },
  times: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.xs,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.sm,
  },
  time: { flexDirection: 'row', justifyContent: 'space-between' },
  tabular: { fontVariant: ['tabular-nums'] },
});
