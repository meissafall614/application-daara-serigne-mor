import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SignInRequired } from '@/components/auth/SignInRequired';
import { BrochureCard } from '@/components/cards/BrochureCard';
import { VideoCard } from '@/components/cards/VideoCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { SideAction } from '@/components/ui/SideAction';
import { useClearHistory, useHistoryList, useRemoveHistoryEntry } from '@/features/history/api';
import { useAuthStore } from '@/store/auth.store';
import { colors, spacing } from '@/theme';
import type { BrochureItem, HistoryEntry, VideoItem } from '@/types/api';
import { formatTimeAgo } from '@/utils/time-ago';

export default function HistoryScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const authenticated = useAuthStore((state) => state.status === 'authenticated');

  const list = useHistoryList();
  const remove = useRemoveHistoryEntry();
  const clear = useClearHistory();
  const items = useMemo(() => list.data?.pages.flatMap((page) => page.items) ?? [], [list.data]);

  const confirmClear = () =>
    Alert.alert(t('settings.privacy.clearHistoryTitle'), t('settings.privacy.clearHistoryMessage'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('common.clear'), style: 'destructive', onPress: () => clear.mutate() },
    ]);

  const renderEntry = ({ item: entry }: { item: HistoryEntry }) => {
    const open = (pathname: '/brochure/[id]' | '/video/[id]') => () =>
      router.push({ pathname, params: { id: String(entry.targetId) } });

    const content =
      !entry.available || !entry.item ? (
        <Card style={styles.unavailable}>
          <AppText color={colors.textSecondary}>{t('favoritesScreen.unavailable')}</AppText>
        </Card>
      ) : entry.type === 'brochure' ? (
        <BrochureCard variant="row" brochure={entry.item as BrochureItem} onPress={open('/brochure/[id]')} />
      ) : (
        <VideoCard video={entry.item as VideoItem} onPress={open('/video/[id]')} />
      );

    return (
      <View style={styles.entry}>
        <SideAction
          icon="close-circle-outline"
          label={t('common.remove')}
          onPress={() => remove.mutate({ type: entry.type, id: entry.targetId })}
        >
          {content}
        </SideAction>
        <AppText variant="caption" color={colors.textSecondary} style={styles.when}>
          {t('historyScreen.viewed', { when: formatTimeAgo(entry.viewedAt, t, i18n.language) })}
        </AppText>
      </View>
    );
  };

  return (
    <Screen>
      <AppHeader
        showBack
        title={t('historyScreen.title')}
        right={
          authenticated && items.length > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel={t('common.clear')} hitSlop={8} onPress={confirmClear}>
              <Ionicons name="trash-outline" size={22} color={colors.error} />
            </Pressable>
          ) : undefined
        }
      />

      {!authenticated ? (
        <SignInRequired />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(entry) => `${entry.type}-${entry.targetId}`}
          contentContainerStyle={styles.content}
          renderItem={renderEntry}
          ListEmptyComponent={
            list.isPending ? (
              <LoadingState />
            ) : list.isError ? (
              <ErrorState error={list.error} onRetry={() => void list.refetch()} />
            ) : (
              <EmptyState
                icon="time-outline"
                title={t('historyScreen.emptyTitle')}
                description={t('historyScreen.emptyDescription')}
              />
            )
          }
          ListFooterComponent={
            list.isFetchingNextPage ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : undefined
          }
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
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.md, flexGrow: 1 },
  entry: { gap: 2 },
  when: { paddingHorizontal: spacing.xs },
  unavailable: { padding: spacing.md },
  footer: { paddingVertical: spacing.lg },
});
