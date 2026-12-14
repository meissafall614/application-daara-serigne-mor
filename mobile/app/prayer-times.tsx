import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { PrayerCard } from '@/components/cards/PrayerCard';
import { ScheduleAccordion } from '@/components/prayers/ScheduleAccordion';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { SecondaryButton } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { formatCountdown } from '@/features/prayers/countdown';
import { computeNextPrayer } from '@/features/prayers/next-prayer';
import { useCurrentSchedule, usePastSchedules, useUpcomingSchedules } from '@/features/prayers/api';
import { useNow } from '@/hooks/useNow';
import { colors, spacing } from '@/theme';
import { dakarClock } from '@/utils/dakar-time';
import { formatDate } from '@/utils/format';

export default function PrayerTimesScreen() {
  const { t, i18n } = useTranslation();
  const now = useNow(30_000);
  const current = useCurrentSchedule();
  const upcoming = useUpcomingSchedules();
  const past = usePastSchedules();
  const [refreshing, setRefreshing] = useState(false);

  const schedule = current.data ?? null;
  const info = useMemo(
    () => (schedule ? computeNextPrayer(schedule.times, schedule.endDate, dakarClock(now)) : null),
    [schedule, now],
  );
  const pastItems = useMemo(() => past.data?.pages.flatMap((page) => page.items) ?? [], [past.data]);

  const refresh = async () => {
    setRefreshing(true);
    try {
      await Promise.all([current.refetch(), upcoming.refetch(), past.refetch()]);
    } finally {
      setRefreshing(false);
    }
  };

  const currentBlock = (() => {
    if (current.isPending) return <LoadingState />;
    if (current.isError && current.data === undefined) {
      return <ErrorState error={current.error} onRetry={() => void current.refetch()} />;
    }
    if (!schedule || !info || info.expired) {
      return (
        <EmptyState
          icon="time-outline"
          title={t('prayers.noSchedule')}
          description={t('prayers.noScheduleHint')}
        />
      );
    }

    const next = info.next;
    return (
      <View style={styles.block}>
        <View style={styles.meta}>
          <Chip label={t('prayerTimes.inForce')} tone="success" />
          <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
            {t('prayers.validity', {
              start: formatDate(schedule.startDate, i18n.language),
              end: formatDate(schedule.endDate, i18n.language),
            })}
          </AppText>
        </View>

        {next ? (
          <AppText weight="semibold" color={colors.primary}>
            {t(`prayers.${next.prayer}`)} · {formatCountdown(info.minutesUntil ?? 0, t)}
            {next.tomorrow ? ` · ${t('prayers.tomorrow')}` : ''}
          </AppText>
        ) : info.scheduleEndsToday ? (
          <AppText color={colors.textSecondary}>{t('prayers.scheduleEnded')}</AppText>
        ) : null}

        {schedule.times.map((item) => {
          const isNext = !!next && !next.tomorrow && next.prayer === item.prayer;
          return (
            <PrayerCard
              key={item.prayer}
              prayer={item.prayer}
              time={item.time}
              isNext={isNext}
              isPast={info.passed.has(item.prayer) && !isNext}
            />
          );
        })}

        <AppText variant="caption" color={colors.textSecondary} style={styles.center}>
          {t('prayerTimes.official')}
        </AppText>
      </View>
    );
  })();

  const header = (
    <View style={styles.header}>
      <SectionHeader title={t('prayerTimes.current')} />
      {currentBlock}

      {(upcoming.data?.length ?? 0) > 0 && (
        <View style={styles.block}>
          <SectionHeader title={t('prayerTimes.upcoming')} />
          {upcoming.data!.map((item) => (
            <ScheduleAccordion key={item.id} schedule={item} />
          ))}
        </View>
      )}

      <SectionHeader title={t('prayerTimes.history')} />
    </View>
  );

  return (
    <Screen>
      <AppHeader showBack title={t('prayerTimes.title')} />
      <FlatList
        data={pastItems}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={header}
        renderItem={({ item }) => <ScheduleAccordion schedule={item} />}
        ListEmptyComponent={
          past.isPending ? (
            <LoadingState />
          ) : past.isError ? (
            <ErrorState error={past.error} onRetry={() => void past.refetch()} />
          ) : (
            <AppText color={colors.textSecondary}>{t('prayerTimes.historyEmpty')}</AppText>
          )
        }
        ListFooterComponent={
          past.hasNextPage ? (
            <View style={styles.more}>
              <SecondaryButton
                title={t('prayerTimes.loadMore')}
                onPress={() => void past.fetchNextPage()}
                loading={past.isFetchingNextPage}
              />
            </View>
          ) : undefined
        }
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.primary} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xxl },
  header: { gap: spacing.md, marginBottom: spacing.md },
  block: { gap: spacing.sm },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
  center: { textAlign: 'center' },
  separator: { height: spacing.sm },
  more: { paddingTop: spacing.md },
});
