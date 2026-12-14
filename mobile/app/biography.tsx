import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { CoverImage } from '@/components/ui/CoverImage';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { FilterPill } from '@/components/ui/FilterPill';
import { LoadingState } from '@/components/ui/LoadingState';
import { MarkdownText } from '@/components/ui/MarkdownText';
import { Screen } from '@/components/ui/Screen';
import { useBiography } from '@/features/biography/api';
import { mediaUrl } from '@/services/config';
import { colors, radius, spacing } from '@/theme';
import type { BiographySectionItem, BiographySectionType } from '@/types/api';
import { localize } from '@/utils/localize';

const TYPE_ORDER: BiographySectionType[] = [
  'presentation',
  'biography',
  'journey',
  'teachings',
  'timeline',
  'gallery',
  'testimony',
];

function SectionView({ section, language }: { section: BiographySectionItem; language: string }) {
  const title = localize(section.title, language);
  const body = localize(section.body, language);
  const image = mediaUrl(section.imageUrl);

  switch (section.type) {
    case 'timeline':
      return (
        <View style={styles.timelineRow}>
          <View style={styles.year}>
            <AppText weight="bold" color={colors.primaryDark}>
              {section.year ?? '·'}
            </AppText>
          </View>
          <View style={styles.timelineBody}>
            <AppText weight="bold" color={colors.primaryDark}>
              {title}
            </AppText>
            <MarkdownText>{body}</MarkdownText>
          </View>
        </View>
      );

    case 'testimony':
      return (
        <Card style={styles.testimony}>
          <Ionicons name="chatbox-ellipses-outline" size={22} color={colors.gold} />
          <MarkdownText>{body}</MarkdownText>
          <AppText weight="semibold" color={colors.primary}>
            — {title}
          </AppText>
        </Card>
      );

    case 'gallery':
      return (
        <View style={styles.photo}>
          <CoverImage uri={image} icon="image-outline" style={styles.photoImage} />
          <AppText weight="semibold">{title}</AppText>
          {body ? (
            <AppText variant="caption" color={colors.textSecondary}>
              {body}
            </AppText>
          ) : null}
        </View>
      );

    default:
      return (
        <View style={styles.article}>
          {image ? <CoverImage uri={image} icon="image-outline" style={styles.hero} /> : null}
          <AppText variant="title" weight="bold" color={colors.primaryDark}>
            {title}
          </AppText>
          <MarkdownText>{body}</MarkdownText>
        </View>
      );
  }
}

export default function BiographyScreen() {
  const { t, i18n } = useTranslation();
  const query = useBiography();
  const [selected, setSelected] = useState<BiographySectionType | null>(null);

  const sections = query.data ?? [];
  const types = useMemo(
    () => TYPE_ORDER.filter((type) => sections.some((section) => section.type === type)),
    [sections],
  );
  const active = selected && types.includes(selected) ? selected : (types[0] ?? null);
  const visible = sections.filter((section) => section.type === active);

  return (
    <Screen>
      <AppHeader showBack title={t('biography.title')} />

      {query.isPending ? (
        <LoadingState />
      ) : query.isError && !query.data ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : sections.length === 0 ? (
        <EmptyState
          icon="person-circle-outline"
          title={t('biography.emptyTitle')}
          description={t('biography.emptyDescription')}
        />
      ) : (
        <>
          {types.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pills}>
              {types.map((type) => (
                <FilterPill
                  key={type}
                  label={t(`biography.types.${type}`)}
                  selected={active === type}
                  onPress={() => setSelected(type)}
                />
              ))}
            </ScrollView>
          )}

          <ScrollView
            contentContainerStyle={styles.content}
            refreshControl={
              <RefreshControl
                refreshing={query.isRefetching}
                onRefresh={() => void query.refetch()}
                tintColor={colors.primary}
              />
            }
          >
            {active === 'gallery' ? (
              <View style={styles.grid}>
                {visible.map((section) => (
                  <SectionView key={section.id} section={section} language={i18n.language} />
                ))}
              </View>
            ) : (
              visible.map((section) => <SectionView key={section.id} section={section} language={i18n.language} />)
            )}
            {active && visible.length === 0 ? <Chip label={t('biography.emptyTitle')} tone="neutral" /> : null}
          </ScrollView>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  pills: { flexDirection: 'row', gap: spacing.sm, padding: spacing.md },
  content: { padding: spacing.md, gap: spacing.lg, paddingBottom: spacing.xxl },
  article: { gap: spacing.md },
  hero: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.md },
  timelineRow: { flexDirection: 'row', gap: spacing.md },
  year: {
    width: 64,
    height: 36,
    borderRadius: radius.full,
    borderWidth: 2,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineBody: { flex: 1, gap: spacing.xs },
  testimony: { padding: spacing.md, gap: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  photo: { width: '47%', gap: spacing.xs },
  photoImage: { width: '100%', aspectRatio: 1, borderRadius: radius.md },
});
