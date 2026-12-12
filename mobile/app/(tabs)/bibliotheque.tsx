import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { BrochureCard } from '@/components/cards/BrochureCard';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { SecondaryButton } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { FilterPill } from '@/components/ui/FilterPill';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { SearchInput } from '@/components/ui/SearchInput';
import { useBrochureCategories, useBrochureList } from '@/features/brochures/api';
import { useDownloadsStore } from '@/features/downloads/store';
import { useBrochureFavorites } from '@/features/favorites/api';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { colors, spacing } from '@/theme';
import { localize } from '@/utils/localize';

const PADDING = spacing.md;
const GAP = spacing.md;

export default function LibraryScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const cardWidth = (width - PADDING * 2 - GAP) / 2;

  const [searchText, setSearchText] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [language, setLanguage] = useState<'fr' | 'ar' | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const search = useDebouncedValue(searchText.trim(), 400);
  const categories = useBrochureCategories();
  const list = useBrochureList({ search, categoryId, language });
  const favorites = useBrochureFavorites();
  const downloadCount = useDownloadsStore((state) => Object.keys(state.items).length);

  const items = useMemo(() => list.data?.pages.flatMap((page) => page.items) ?? [], [list.data]);
  const hasFilters = !!search || categoryId !== null || language !== null;
  const filtersVisible = showFilters || language !== null;

  const resetFilters = () => {
    setSearchText('');
    setCategoryId(null);
    setLanguage(null);
  };

  const empty = list.isPending ? (
    <LoadingState />
  ) : list.isError ? (
    <View style={styles.errorBox}>
      <ErrorState error={list.error} onRetry={() => void list.refetch()} />
      {downloadCount > 0 && (
        <SecondaryButton title={t('library.openDownloads')} onPress={() => router.push('/downloads')} />
      )}
    </View>
  ) : hasFilters ? (
    <EmptyState
      icon="search-outline"
      title={t('library.emptyTitle')}
      description={t('library.emptyDescription')}
      actionLabel={t('library.resetFilters')}
      onAction={resetFilters}
    />
  ) : (
    <EmptyState
      icon="book-outline"
      title={t('library.noBrochuresTitle')}
      description={t('library.noBrochuresDescription')}
    />
  );

  return (
    <Screen>
      <AppHeader
        title={t('tabs.library')}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('library.openDownloads')}
            hitSlop={8}
            onPress={() => router.push('/downloads')}
          >
            <Ionicons name="cloud-download-outline" size={24} color={colors.primary} />
            {downloadCount > 0 && (
              <View style={styles.badge}>
                <AppText variant="caption" weight="bold" color={colors.white}>
                  {downloadCount}
                </AppText>
              </View>
            )}
          </Pressable>
        }
      />

      <View style={styles.filters}>
        <SearchInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder={t('library.searchPlaceholder')}
          onFilterPress={() => setShowFilters((value) => !value)}
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
          <FilterPill
            label={t('library.allCategories')}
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

        {filtersVisible && (
          <View style={styles.pills}>
            <FilterPill
              label={t('library.allLanguages')}
              selected={language === null}
              onPress={() => setLanguage(null)}
            />
            <FilterPill label={t('library.french')} selected={language === 'fr'} onPress={() => setLanguage('fr')} />
            <FilterPill label={t('library.arabic')} selected={language === 'ar'} onPress={() => setLanguage('ar')} />
          </View>
        )}
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        numColumns={2}
        columnWrapperStyle={styles.column}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <BrochureCard
            brochure={item}
            style={{ width: cardWidth }}
            isFavorite={favorites.isFavorite(item.id)}
            onToggleFavorite={() => favorites.toggle(item.id)}
            onPress={() => router.push({ pathname: '/brochure/[id]', params: { id: String(item.id) } })}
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
  filters: { padding: PADDING, gap: spacing.sm, backgroundColor: colors.cream },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  listContent: { paddingHorizontal: PADDING, paddingBottom: spacing.xxl, gap: GAP },
  column: { gap: GAP },
  footer: { paddingVertical: spacing.lg },
  errorBox: { gap: spacing.sm },
  badge: {
    position: 'absolute',
    top: -6,
    end: -8,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: 9,
    backgroundColor: colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
