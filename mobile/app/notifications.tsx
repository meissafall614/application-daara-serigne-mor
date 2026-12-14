import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SignInRequired } from '@/components/auth/SignInRequired';
import { NotificationCard } from '@/components/cards/NotificationCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import {
  useInbox,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useUnreadCount,
} from '@/features/notifications/api';
import { routeForNotification } from '@/features/notifications/routing';
import { useAuthStore } from '@/store/auth.store';
import { colors, spacing } from '@/theme';
import type { InboxNotification } from '@/types/api';

type Filter = 'all' | 'unread';

export default function NotificationsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const authenticated = useAuthStore((state) => state.status === 'authenticated');
  const [filter, setFilter] = useState<Filter>('all');

  const inbox = useInbox(filter === 'unread');
  const unread = useUnreadCount().data ?? 0;
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const items = useMemo(() => inbox.data?.pages.flatMap((page) => page.items) ?? [], [inbox.data]);

  const open = (notification: InboxNotification) => {
    if (!notification.isRead) markRead.mutate(notification.id);
    const href = routeForNotification(notification.payload);
    if (href) router.push(href);
  };

  return (
    <Screen>
      <AppHeader
        showBack
        title={t('inbox.title')}
        right={
          authenticated && unread > 0 ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('inbox.markAllRead')}
              hitSlop={8}
              onPress={() => markAll.mutate()}
            >
              <Ionicons name="checkmark-done" size={24} color={colors.primary} />
            </Pressable>
          ) : undefined
        }
      />

      {!authenticated ? (
        <SignInRequired />
      ) : (
        <>
          <View style={styles.switch}>
            <SegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: t('inbox.all') },
                { value: 'unread', label: unread > 0 ? `${t('inbox.unread')} (${unread})` : t('inbox.unread') },
              ]}
            />
          </View>

          <FlatList
            data={items}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.content}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={({ item }) => <NotificationCard notification={item} onPress={() => open(item)} />}
            ListEmptyComponent={
              inbox.isPending ? (
                <LoadingState />
              ) : inbox.isError ? (
                <ErrorState error={inbox.error} onRetry={() => void inbox.refetch()} />
              ) : filter === 'unread' ? (
                <EmptyState
                  icon="checkmark-done-outline"
                  title={t('inbox.emptyUnreadTitle')}
                  description={t('inbox.emptyUnreadDescription')}
                />
              ) : (
                <EmptyState
                  icon="notifications-off-outline"
                  title={t('inbox.emptyTitle')}
                  description={t('inbox.emptyDescription')}
                />
              )
            }
            ListFooterComponent={
              inbox.isFetchingNextPage ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : undefined
            }
            onEndReached={() => {
              if (inbox.hasNextPage && !inbox.isFetchingNextPage) void inbox.fetchNextPage();
            }}
            onEndReachedThreshold={0.5}
            refreshControl={
              <RefreshControl
                refreshing={inbox.isRefetching && !inbox.isFetchingNextPage}
                onRefresh={() => void inbox.refetch()}
                tintColor={colors.primary}
              />
            }
          />
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  switch: { padding: spacing.md },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xxl, flexGrow: 1 },
  separator: { height: spacing.sm },
  footer: { paddingVertical: spacing.lg },
});
