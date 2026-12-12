import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { CoverImage } from '@/components/ui/CoverImage';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { useBrochure } from '@/features/brochures/api';
import { shareBrochure } from '@/features/brochures/share';
import { useDownloadsStore } from '@/features/downloads/store';
import { useDownload } from '@/features/downloads/useDownload';
import { useBrochureFavorites } from '@/features/favorites/api';
import { apiFetch } from '@/services/api';
import { mediaUrl } from '@/services/config';
import { useAuthStore } from '@/store/auth.store';
import { colors, radius, spacing } from '@/theme';
import { formatBytes, formatDate } from '@/utils/format';
import { localize } from '@/utils/localize';

export default function BrochureDetailScreen() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = Number(rawId);

  const query = useBrochure(id);
  const favorites = useBrochureFavorites();
  const authenticated = useAuthStore((state) => state.status === 'authenticated');

  // En ligne, on affiche les données à jour ; hors connexion, la copie enregistrée au téléchargement
  const entry = useDownloadsStore((state) => state.items[id]);
  const brochure = query.data ?? entry?.brochure;
  const downloadFor = useDownload(brochure);

  // Historique de consultation (membres connectés, quand le contenu vient du serveur)
  useEffect(() => {
    if (authenticated && query.data) {
      apiFetch('/history', { method: 'POST', body: { type: 'brochure', targetId: id } }).catch(() => {});
    }
  }, [authenticated, query.data, id]);

  if (!brochure) {
    return (
      <Screen>
        <AppHeader showBack />
        {query.isPending ? <LoadingState /> : <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
      </Screen>
    );
  }

  const coverUri = downloadFor.entry?.coverUri ?? mediaUrl(brochure.coverUrl);
  const category = localize(brochure.category?.name, i18n.language);
  const isFavorite = favorites.isFavorite(brochure.id);

  return (
    <Screen>
      <AppHeader
        showBack
        title={brochure.title}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.share')}
            hitSlop={8}
            onPress={() => void shareBrochure(brochure)}
          >
            <Ionicons name="share-outline" size={24} color={colors.primary} />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.coverShadow}>
          <CoverImage uri={coverUri} style={styles.cover} />
        </View>

        <View style={styles.titleBlock}>
          <AppText variant="title" weight="bold" color={colors.primaryDark} style={styles.center}>
            {brochure.title}
          </AppText>
          <View style={styles.chips}>
            {category ? <Chip label={category} tone="primary" /> : null}
            <Chip label={t(`brochure.languages.${brochure.language}`)} tone="neutral" />
            {brochure.pageCount ? (
              <Chip label={t('library.pages', { count: brochure.pageCount })} tone="neutral" />
            ) : null}
            {downloadFor.isDownloaded && <Chip label={t('brochure.downloaded')} tone="success" />}
          </View>
          <AppText variant="caption" color={colors.textSecondary} style={styles.center}>
            {[
              brochure.publishedAt
                ? t('brochure.publishedOn', { date: formatDate(brochure.publishedAt, i18n.language) })
                : null,
              brochure.downloadCount > 0 ? t('brochure.downloadsCount', { count: brochure.downloadCount }) : null,
              downloadFor.entry ? formatBytes(downloadFor.entry.sizeBytes) : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </AppText>
        </View>

        {brochure.description ? <AppText>{brochure.description}</AppText> : null}

        {downloadFor.error && <ErrorBanner message={downloadFor.error} />}

        <View style={styles.actions}>
          <PrimaryButton
            title={t('brochure.read')}
            onPress={() => router.push({ pathname: '/reader/[id]', params: { id: String(brochure.id) } })}
          />

          {downloadFor.isDownloaded ? (
            <SecondaryButton title={t('brochure.removeDownload')} onPress={downloadFor.remove} />
          ) : (
            <SecondaryButton
              title={downloadFor.downloading ? t('brochure.downloading') : t('brochure.download')}
              onPress={() => void downloadFor.start()}
              loading={downloadFor.downloading}
              // Hors connexion et non téléchargé : le serveur est injoignable
              disabled={!query.data}
            />
          )}

          <SecondaryButton
            title={isFavorite ? t('brochure.removeFavorite') : t('brochure.addFavorite')}
            onPress={() => favorites.toggle(brochure.id)}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  coverShadow: {
    alignSelf: 'center',
    width: '58%',
    borderRadius: radius.md,
    shadowColor: '#000',
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  cover: { width: '100%', aspectRatio: 3 / 4, borderRadius: radius.md },
  titleBlock: { alignItems: 'center', gap: spacing.sm },
  center: { textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.xs },
  actions: { gap: spacing.sm },
});
