import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { isPdfViewerAvailable, PdfViewer, PdfViewerHandle } from '@/components/pdf/PdfViewer';
import { PdfFallback } from '@/components/pdf/PdfFallback';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { ErrorState } from '@/components/ui/ErrorState';
import type { IconName } from '@/components/ui/icon';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { useBrochure } from '@/features/brochures/api';
import { shareBrochure } from '@/features/brochures/share';
import { localFileExists, removeDownload } from '@/features/downloads/service';
import { useDownloadsStore } from '@/features/downloads/store';
import { useDownload } from '@/features/downloads/useDownload';
import { useBrochureFavorites } from '@/features/favorites/api';
import { mediaUrl } from '@/services/config';
import { colors, radius, spacing } from '@/theme';

const MIN_SCALE = 1;
const MAX_SCALE = 4;

export default function ReaderScreen() {
  const { t } = useTranslation();
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = Number(rawId);

  const query = useBrochure(id);
  const entry = useDownloadsStore((state) => state.items[id]);
  const brochure = query.data ?? entry?.brochure;
  const download = useDownload(brochure);
  const favorites = useBrochureFavorites();

  // Fichier téléchargé : lu depuis le téléphone, sans réseau. S'il a disparu, on oublie l'entrée.
  const localUri = useMemo(
    () => (entry && localFileExists(entry.fileUri) ? entry.fileUri : null),
    [entry],
  );
  useEffect(() => {
    if (entry && !localUri) removeDownload(id);
  }, [entry, localUri, id]);

  // La source reste la même pendant la lecture, même si un téléchargement se termine entre-temps
  const sourceRef = useRef<string | null>(null);
  if (!sourceRef.current) {
    sourceRef.current = localUri ?? (query.data ? mediaUrl(query.data.fileUrl) : null);
  }
  const source = sourceRef.current;

  const viewerRef = useRef<PdfViewerHandle>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [scale, setScale] = useState(MIN_SCALE);
  const [failed, setFailed] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const goTo = (target: number) => {
    if (total < 1) return;
    viewerRef.current?.goToPage(Math.min(Math.max(target, 1), total));
  };

  const body = (() => {
    if (!source) {
      return query.isPending ? (
        <LoadingState />
      ) : (
        <ErrorState error={query.error} message={t('reader.offlineHint')} onRetry={() => void query.refetch()} />
      );
    }

    if (!isPdfViewerAvailable) return <PdfFallback localUri={localUri} remoteUrl={source} />;

    if (failed) {
      return (
        <ErrorState
          message={`${t('reader.loadError')}${localUri ? '' : `\n${t('reader.offlineHint')}`}`}
          onRetry={() => {
            setFailed(false);
            setReloadKey((value) => value + 1);
          }}
        />
      );
    }

    return (
      <View style={styles.viewer}>
        <PdfViewer
          key={reloadKey}
          ref={viewerRef}
          uri={source}
          scale={scale}
          onLoadComplete={(pages) => setTotal(pages)}
          onPageChanged={(current, pages) => {
            setPage(current);
            setTotal(pages);
          }}
          onError={() => setFailed(true)}
        />

        {total > 0 && (
          <View style={styles.pageBar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('reader.previous')}
              hitSlop={8}
              disabled={page <= 1}
              onPress={() => goTo(page - 1)}
            >
              <Ionicons name="chevron-up" size={20} color={page <= 1 ? colors.border : colors.white} />
            </Pressable>
            <AppText weight="semibold" color={colors.white} style={styles.tabular}>
              {t('reader.page', { page, total })}
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('reader.next')}
              hitSlop={8}
              disabled={page >= total}
              onPress={() => goTo(page + 1)}
            >
              <Ionicons name="chevron-down" size={20} color={page >= total ? colors.border : colors.white} />
            </Pressable>
          </View>
        )}

        <View style={styles.zoom}>
          <ZoomButton
            icon="add"
            label={t('reader.zoomIn')}
            onPress={() => setScale((value) => Math.min(value + 0.5, MAX_SCALE))}
          />
          <ZoomButton
            icon="remove"
            label={t('reader.zoomOut')}
            onPress={() => setScale((value) => Math.max(value - 0.5, MIN_SCALE))}
          />
        </View>
      </View>
    );
  })();

  const isFavorite = brochure ? favorites.isFavorite(brochure.id) : false;

  return (
    <Screen style={{ backgroundColor: colors.white }}>
      <AppHeader showBack title={brochure?.title ?? ''} />
      <View style={styles.flex}>{body}</View>

      {brochure && (
        <View style={styles.bar}>
          <BarAction
            icon={download.isDownloaded ? 'checkmark-circle' : 'download-outline'}
            label={download.isDownloaded ? t('brochure.downloaded') : t('brochure.download')}
            busy={download.downloading}
            active={download.isDownloaded}
            onPress={download.isDownloaded ? download.remove : () => void download.start()}
          />
          <BarAction icon="share-outline" label={t('common.share')} onPress={() => void shareBrochure(brochure)} />
          <BarAction
            icon={isFavorite ? 'heart' : 'heart-outline'}
            label={t(isFavorite ? 'brochure.removeFavorite' : 'brochure.addFavorite')}
            active={isFavorite}
            onPress={() => favorites.toggle(brochure.id)}
          />
        </View>
      )}
    </Screen>
  );
}

function ZoomButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.zoomButton}>
      <Ionicons name={icon} size={22} color={colors.primary} />
    </Pressable>
  );
}

function BarAction({
  icon,
  label,
  onPress,
  active,
  busy,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  active?: boolean;
  busy?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={busy}
      onPress={onPress}
      style={styles.action}
    >
      {busy ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <Ionicons
          name={icon}
          size={24}
          color={active ? (icon.startsWith('heart') ? colors.error : colors.success) : colors.primary}
        />
      )}
      <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  viewer: { flex: 1 },
  tabular: { fontVariant: ['tabular-nums'] },
  pageBar: {
    position: 'absolute',
    top: spacing.md,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: 'rgba(11,57,41,0.88)',
  },
  zoom: { position: 'absolute', end: spacing.md, bottom: spacing.xl, gap: spacing.sm },
  zoomButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  bar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.white,
    paddingVertical: spacing.sm,
  },
  action: { flex: 1, alignItems: 'center', gap: 2, minHeight: 48, justifyContent: 'center' },
});
