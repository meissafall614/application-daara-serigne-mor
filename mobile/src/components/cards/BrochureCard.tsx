import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { CoverImage } from '@/components/ui/CoverImage';
import { FavoriteButton } from '@/components/ui/FavoriteButton';
import { mediaUrl } from '@/services/config';
import { colors, radius, spacing } from '@/theme';
import type { BrochureItem } from '@/types/api';
import { localize } from '@/utils/localize';

type Props = {
  brochure: BrochureItem;
  /** grid : catalogue en colonnes (largeur donnée par le parent) ; row : liste. */
  variant?: 'grid' | 'row';
  onPress?: () => void;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  /** Remplace le bouton de favori en fin de ligne (variante row). */
  trailing?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function BrochureCard({
  brochure,
  variant = 'grid',
  onPress,
  isFavorite = false,
  onToggleFavorite,
  trailing,
  style,
}: Props) {
  const { t, i18n } = useTranslation();
  const cover = mediaUrl(brochure.coverUrl);
  const category = localize(brochure.category?.name, i18n.language);
  const meta = [category, brochure.pageCount ? t('library.pages', { count: brochure.pageCount }) : null]
    .filter(Boolean)
    .join(' · ');

  if (variant === 'row') {
    return (
      <Card onPress={onPress} style={[styles.row, style]} accessibilityLabel={brochure.title}>
        <CoverImage uri={cover} style={styles.rowCover} />
        <View style={styles.rowBody}>
          <AppText weight="semibold" numberOfLines={2}>
            {brochure.title}
          </AppText>
          {meta ? (
            <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
              {meta}
            </AppText>
          ) : null}
        </View>
        {trailing ??
          (onToggleFavorite ? <FavoriteButton active={isFavorite} onPress={onToggleFavorite} /> : null)}
      </Card>
    );
  }

  return (
    <Card onPress={onPress} style={style} accessibilityLabel={brochure.title}>
      <View>
        <CoverImage uri={cover} style={styles.gridCover} />
        <View style={styles.language}>
          <AppText variant="caption" weight="bold" color={colors.white}>
            {brochure.language.toUpperCase()}
          </AppText>
        </View>
        {onToggleFavorite && (
          <View style={styles.favorite}>
            <FavoriteButton active={isFavorite} onPress={onToggleFavorite} />
          </View>
        )}
      </View>
      <View style={styles.gridBody}>
        <AppText weight="semibold" numberOfLines={2}>
          {brochure.title}
        </AppText>
        {category ? (
          <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
            {category}
          </AppText>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  gridCover: { width: '100%', aspectRatio: 3 / 4 },
  gridBody: { padding: spacing.sm, gap: 2 },
  language: {
    position: 'absolute',
    top: spacing.sm,
    start: spacing.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
    backgroundColor: 'rgba(11,57,41,0.85)',
  },
  favorite: { position: 'absolute', top: spacing.sm, end: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm },
  rowCover: { width: 56, height: 72, borderRadius: radius.sm },
  rowBody: { flex: 1, gap: 2 },
});
