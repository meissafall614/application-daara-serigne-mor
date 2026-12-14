import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { VideoCard } from '@/components/cards/VideoCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { FilterPill } from '@/components/ui/FilterPill';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { SearchInput } from '@/components/ui/SearchInput';
import { useVideoCategories, useVideoList } from '@/features/videos/api';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { colors, spacing } from '@/theme';
import { localize } from '@/utils/localize';

export default function VideosScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [searchText, setSearchText] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);

  const search = useDebouncedValue(searchText.trim(), 400);
  const categories = useVideoCategories();
  const list = useVideoList({ search, categoryId });
  const items = useMemo(() => list.data?.pages.flatMap((page) => page.items) ?? [], [list.data]);
  const hasFilters = !!search || categoryId !== null;

  const empty = list.isPending ? (
    <LoadingState />
  ) : list.isError ? (
    <ErrorState error={list.error} onRetry={() => void list.refetch()} />
  ) : hasFilters ? (
    <EmptyState
      icon="search-outline"
      title={t('videos.emptyTitle')}
      description={t('videos.emptyDescription')}
      actionLabel={t('library.resetFilters')}
      onAction={() => {
        setSearchText('');
        setCategoryId(null);
      }}
    />
  ) : (
    <EmptyState
      icon="play-circle-outline"
      title={t('videos.noVideosTitle')}
      description={t('videos.noVideosDescription')}
    />
  );

  return (
    <Screen>
      <AppHeader showBack title={t('videos.title')} />

      <View style={styles.filters}>
        <SearchInput value={searchText} onChangeText={setSearchText} placeholder={t('videos.searchPlaceholder')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          <FilterPill
            label={t('videos.allCategories')}
            selected={categoryId === null}
            onPress={() => setCategoryId(null)}
          />
          {(categories.data ?? []).map((category) => (
            <FilterPill
              key={category.id}
              label={localize(category.name, i18n.language)}
              selected={categoryId === category.id}
              onPress={() => setCategoryId(category.id)}
            />
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <VideoCard
            video={item}
            onPress={() => router.push({ pathname: '/video/[id]', params: { id: String(item.id) } })}
          />
        )}
        ListEmptyComponent={empty}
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
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { padding: spacing.md, gap: spacing.sm, backgroundColor: colors.cream },
  pills: { flexDirection: 'row', gap: spacing.sm },
  content: { padding: spacing.md, paddingBottom: spacing.xxl, flexGrow: 1 },
  separator: { height: spacing.sm },
  footer: { paddingVertical: spacing.lg },
});
