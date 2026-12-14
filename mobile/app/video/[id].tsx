import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { EmbedPlayer } from '@/components/video/EmbedPlayer';
import { HostedVideoPlayer } from '@/components/video/HostedVideoPlayer';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { CoverImage } from '@/components/ui/CoverImage';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { useFavorites } from '@/features/favorites/api';
import { isHttpsUrl } from '@/features/videos/embed';
import { useVideo } from '@/features/videos/api';
import { apiFetch } from '@/services/api';
import { mediaUrl } from '@/services/config';
import { useAuthStore } from '@/store/auth.store';
import { colors, spacing } from '@/theme';
import { formatDate, formatDuration } from '@/utils/format';
import { localize } from '@/utils/localize';
import { shareContent } from '@/utils/share';

export default function VideoDetailScreen() {
  const { t, i18n } = useTranslation();
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = Number(rawId);

  const query = useVideo(id);
  const video = query.data;
  const favorites = useFavorites('video');
  const authenticated = useAuthStore((state) => state.status === 'authenticated');

  // Historique de consultation (membres connectés)
  useEffect(() => {
    if (authenticated && video) {
      apiFetch('/history', { method: 'POST', body: { type: 'video', targetId: id } }).catch(() => {});
    }
  }, [authenticated, video, id]);

  if (!video) {
    return (
      <Screen>
        <AppHeader showBack />
        {query.isPending ? <LoadingState /> : <ErrorState error={query.error} onRetry={() => void query.refetch()} />}
      </Screen>
    );
  }

  const providerLabel = video.provider ? t(`videos.providers.${video.provider}`) : '';
  const category = localize(video.category?.name, i18n.language);
  const duration = formatDuration(video.durationSeconds);
  const hostedUri = video.source === 'upload' ? mediaUrl(video.playbackUrl) : null;
  const externalUrl = video.source === 'external' && isHttpsUrl(video.playbackUrl) ? video.playbackUrl : null;
  const isFavorite = favorites.isFavorite(video.id);

  const player = hostedUri ? (
    <HostedVideoPlayer uri={hostedUri} />
  ) : video.embedUrl ? (
    <EmbedPlayer embedUrl={video.embedUrl} />
  ) : (
    <View style={styles.externalOnly}>
      <CoverImage uri={mediaUrl(video.thumbnailUrl)} icon="videocam" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, styles.externalOverlay]}>
        <Ionicons name="open-outline" size={36} color={colors.white} />
        <AppText weight="semibold" color={colors.white} style={styles.center}>
          {t('videos.externalOnly', { provider: providerLabel })}
        </AppText>
      </View>
    </View>
  );

  return (
    <Screen>
      <AppHeader
        showBack
        title={video.title}
        right={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('common.share')}
            hitSlop={8}
            onPress={() => void shareContent({ title: video.title, url: hostedUri ?? externalUrl ?? undefined })}
          >
            <Ionicons name="share-outline" size={24} color={colors.primary} />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.player}>{player}</View>

        <View style={styles.body}>
          <AppText variant="title" weight="bold" color={colors.primaryDark}>
            {video.title}
          </AppText>

          <View style={styles.chips}>
            {category ? <Chip label={category} tone="primary" /> : null}
            <Chip label={t(`videos.languages.${video.language}`)} tone="neutral" />
            {duration ? <Chip label={duration} tone="neutral" /> : null}
          </View>

          {video.publishedAt ? (
            <AppText variant="caption" color={colors.textSecondary}>
              {t('brochure.publishedOn', { date: formatDate(video.publishedAt, i18n.language) })}
            </AppText>
          ) : null}

          {video.description ? <AppText>{video.description}</AppText> : null}

          <View style={styles.actions}>
            {externalUrl && !hostedUri && (
              <>
                {!video.embedUrl && (
                  <PrimaryButton
                    title={t('videos.openIn', { provider: providerLabel })}
                    onPress={() => void Linking.openURL(externalUrl)}
                  />
                )}
                {video.embedUrl && (
                  <>
                    <AppText variant="caption" color={colors.textSecondary} style={styles.center}>
                      {t('videos.embedFallback')}
                    </AppText>
                    <SecondaryButton
                      title={t('videos.openIn', { provider: providerLabel })}
                      onPress={() => void Linking.openURL(externalUrl)}
                    />
                  </>
                )}
              </>
            )}

            <SecondaryButton
              title={isFavorite ? t('favorites.remove') : t('favorites.add')}
              onPress={() => favorites.toggle(video.id)}
            />
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.xxl },
  player: { backgroundColor: '#000' },
  body: { padding: spacing.lg, gap: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  actions: { gap: spacing.sm, marginTop: spacing.sm },
  center: { textAlign: 'center' },
  externalOnly: { width: '100%', aspectRatio: 16 / 9, backgroundColor: colors.primaryDark },
  externalOverlay: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: 'rgba(11,57,41,0.6)',
  },
});
