import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { formatCountdown } from '@/features/prayers/countdown';
import { computeNextPrayer } from '@/features/prayers/next-prayer';
import { useNow } from '@/hooks/useNow';
import { colors, radius, spacing } from '@/theme';
import type { PrayerScheduleItem } from '@/types/api';
import { dakarClock } from '@/utils/dakar-time';
import { formatDate } from '@/utils/format';

type Props = { schedule: PrayerScheduleItem | null };

export function NextPrayerCard({ schedule }: Props) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const now = useNow(30_000);

  const info = useMemo(
    () => (schedule ? computeNextPrayer(schedule.times, schedule.endDate, dakarClock(now)) : null),
    [schedule, now],
  );

  const openPrayers = () => router.push('/prayer-times');

  if (!schedule || !info || info.expired) {
    return (
      <Pressable onPress={openPrayers} style={[styles.card, styles.muted]}>
        <Ionicons name="time-outline" size={28} color={colors.gold} />
        <View style={styles.flex}>
          <AppText variant="subtitle" weight="bold" color={colors.white}>
            {t('prayers.noSchedule')}
          </AppText>
          <AppText variant="caption" color={colors.primaryLight}>
            {t('prayers.noScheduleHint')}
          </AppText>
        </View>
      </Pressable>
    );
  }

  const next = info.next;

  return (
    <Pressable accessibilityRole="button" onPress={openPrayers} style={styles.card}>
      <View style={styles.top}>
        <View style={styles.clock}>
          <Ionicons name="time" size={26} color={colors.gold} />
        </View>

        <View style={styles.flex}>
          <AppText variant="caption" color={colors.primaryLight}>
            {t('prayers.next')}
          </AppText>
          {next ? (
            <>
              <AppText variant="display" weight="bold" color={colors.white}>
                {t(`prayers.${next.prayer}`)}
              </AppText>
              <AppText variant="caption" weight="semibold" color={colors.gold}>
                {formatCountdown(info.minutesUntil ?? 0, t)}
                {next.tomorrow ? ` · ${t('prayers.tomorrow')}` : ''}
              </AppText>
            </>
          ) : (
            <AppText color={colors.white}>{t('prayers.scheduleEnded')}</AppText>
          )}
        </View>

        {next && (
          <AppText variant="display" weight="bold" color={colors.white} style={styles.tabular}>
            {next.time}
          </AppText>
        )}
      </View>

      <View style={styles.grid}>
        {schedule.times.map((item) => {
          const isNext = !!next && !next.tomorrow && next.prayer === item.prayer;
          const isPassed = info.passed.has(item.prayer) && !isNext;
          return (
            <View key={item.prayer} style={[styles.cell, isPassed && styles.passed]}>
              <AppText variant="caption" color={isNext ? colors.gold : colors.primaryLight}>
                {t(`prayers.${item.prayer}`)}
              </AppText>
              <AppText
                variant="subtitle"
                weight="bold"
                color={isNext ? colors.gold : colors.white}
                style={styles.tabular}
              >
                {item.time}
              </AppText>
            </View>
          );
        })}
      </View>

      <AppText variant="caption" color={colors.primaryLight}>
        {t('prayers.validity', {
          start: formatDate(schedule.startDate, i18n.language),
          end: formatDate(schedule.endDate, i18n.language),
        })}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  muted: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  clock: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
  },
  cell: { width: '33.33%', alignItems: 'center', paddingVertical: spacing.xs },
  passed: { opacity: 0.55 },
  tabular: { fontVariant: ['tabular-nums'] },
});
