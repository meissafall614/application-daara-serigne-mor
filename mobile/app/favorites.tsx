import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { SignInRequired } from '@/components/auth/SignInRequired';
import { BrochureCard } from '@/components/cards/BrochureCard';
import { EventCard } from '@/components/cards/EventCard';
import { VideoCard } from '@/components/cards/VideoCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { SideAction } from '@/components/ui/SideAction';
import { useFavoriteList, useRemoveFavorite } from '@/features/favorites/queries';
import { useAuthStore } from '@/store/auth.store';
import { colors, spacing } from '@/theme';
import type { BrochureItem, EventItem, FavoriteEntry, SavedType, VideoItem } from '@/types/api';

export default function FavoritesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const authenticated = useAuthStore((state) => state.status === 'authenticated');
  const [type, setType] = useState<SavedType>('brochure');

  const list = useFavoriteList(type);
  const remove = useRemoveFavorite();
  const items = useMemo(() => list.data?.pages.flatMap((page) => page.items) ?? [], [list.data]);

  const renderEntry = ({ item: entry }: { item: FavoriteEntry }) => {
    const withRemove = (content: React.ReactNode) => (
      <SideAction
        icon="heart-dislike-outline"
        label={t('favorites.remove')}
        onPress={() => remove.mutate({ type: entry.type, id: entry.targetId })}
      >
        {content}
      </SideAction>
    );

    if (!entry.available || !entry.item) {
      return withRemove(
        <Card style={styles.unavailable}>
          <AppText color={colors.textSecondary}>{t('favoritesScreen.unavailable')}</AppText>
        </Card>,
      );
    }

    const open = (pathname: '/brochure/[id]' | '/video/[id]' | '/event/[id]') => () =>
      router.push({ pathname, params: { id: String(entry.targetId) } });

    switch (entry.type) {
      case 'brochure':
        return withRemove(
          <BrochureCard variant="row" brochure={entry.item as BrochureItem} onPress={open('/brochure/[id]')} />,
        );
      case 'video':
        return withRemove(<VideoCard video={entry.item as VideoItem} onPress={open('/video/[id]')} />);
      default:
        return withRemove(<EventCard event={entry.item as EventItem} onPress={open('/event/[id]')} />);
    }
  };

  return (
    <Screen>
      <AppHeader showBack title={t('favoritesScreen.title')} />

      {!authenticated ? (
        <SignInRequired />
      ) : (
        <>
          <View style={styles.switch}>
            <SegmentedControl
              value={type}
              onChange={setType}
              options={[
                { value: 'brochure', label: t('favoritesScreen.brochures') },
                { value: 'video', label: t('favoritesScreen.videos') },
                { value: 'event', label: t('favoritesScreen.events') },
              ]}
            />
          </View>

          <FlatList
            data={items}
            keyExtractor={(entry) => `${entry.type}-${entry.targetId}`}
            contentContainerStyle={styles.content}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            renderItem={renderEntry}
            ListEmptyComponent={
              list.isPending ? (
                <LoadingState />
              ) : list.isError ? (
                <ErrorState error={list.error} onRetry={() => void list.refetch()} />
              ) : (
                <EmptyState
                  icon="heart-outline"
                  title={t('favoritesScreen.emptyTitle')}
                  description={t('favoritesScreen.emptyDescription')}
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
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  switch: { padding: spacing.md },
  content: { paddingHorizontal: spacing.md, paddingBottom: spacing.xxl, flexGrow: 1 },
  separator: { height: spacing.sm },
  unavailable: { padding: spacing.md },
  footer: { paddingVertical: spacing.lg },
});
