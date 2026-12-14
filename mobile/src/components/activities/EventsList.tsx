import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { EventCard } from '@/components/cards/EventCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { FilterPill } from '@/components/ui/FilterPill';
import { LoadingState } from '@/components/ui/LoadingState';
import { useEventList } from '@/features/events/api';
import { colors, spacing } from '@/theme';
import type { EventStatus } from '@/types/api';

const FILTERS: EventStatus[] = ['upcoming', 'ongoing', 'finished', 'cancelled'];

export function EventsList() {
  const { t } = useTranslation();
  const router = useRouter();
  const [status, setStatus] = useState<EventStatus>('upcoming');
  const list = useEventList(status);
  const items = useMemo(() => list.data?.pages.flatMap((page) => page.items) ?? [], [list.data]);

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => String(item.id)}
      contentContainerStyle={styles.content}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      ListHeaderComponent={
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          {FILTERS.map((filter) => (
            <FilterPill
              key={filter}
              label={t(`activities.filters.${filter}`)}
              selected={status === filter}
              onPress={() => setStatus(filter)}
            />
          ))}
        </ScrollView>
      }
      ListEmptyComponent={
        list.isPending ? (
          <LoadingState />
        ) : list.isError ? (
          <ErrorState error={list.error} onRetry={() => void list.refetch()} />
        ) : (
          <EmptyState
            icon="calendar-outline"
            title={t('activities.emptyEventsTitle')}
            description={t('activities.emptyEventsDescription')}
          />
        )
      }
      ListFooterComponent={
        list.isFetchingNextPage ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : undefined
      }
      renderItem={({ item }) => (
        <EventCard
          event={item}
          onPress={() => router.push({ pathname: '/event/[id]', params: { id: String(item.id) } })}
        />
      )}
      onEndReached={() => {
        if (list.hasNextPage && !list.isFetchingNextPage) void list.fetchNextPage();
      }}
      onEndReachedThreshold={0.5}
      refreshControl={
        <RefreshControl
          refreshing={list.isRefetching && !list.isFetchingNextPage}
          onRefresh={() => void list.refetch()}
          tintColor={colors.primary}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xxl, flexGrow: 1 },
  pills: { flexDirection: 'row', gap: spacing.sm, paddingBottom: spacing.md },
  separator: { height: spacing.sm },
  footer: { paddingVertical: spacing.lg },
});
