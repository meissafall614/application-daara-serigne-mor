import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { ErrorState } from '@/components/ui/ErrorState';
import { colors } from '@/theme';

type Props = { uri: string };

/** Vidéo hébergée par le serveur : lecture progressive (Range), plein écran et image dans l'image. */
export function HostedVideoPlayer({ uri }: Props) {
  const { t } = useTranslation();
  const player = useVideoPlayer({ uri }, (instance) => {
    instance.loop = false;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });

  return (
    <View style={styles.box}>
      <VideoView
        player={player}
        style={StyleSheet.absoluteFill}
        nativeControls
        fullscreenOptions={{ enable: true }}
        allowsPictureInPicture
        contentFit="contain"
      />

      {status === 'loading' && (
        <View style={[StyleSheet.absoluteFill, styles.overlay]} pointerEvents="none">
          <ActivityIndicator size="large" color={colors.white} />
        </View>
      )}

      {status === 'error' && (
        <View style={[StyleSheet.absoluteFill, styles.overlay, styles.error]}>
          <ErrorState message={t('videos.playbackError')} onRetry={() => player.replace({ uri })} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000' },
  overlay: { alignItems: 'center', justifyContent: 'center' },
  error: { backgroundColor: colors.white },
});
