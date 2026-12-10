import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { CoverImage } from '@/components/ui/CoverImage';
import { mediaUrl } from '@/services/config';
import { colors, radius, spacing } from '@/theme';
import type { VideoItem } from '@/types/api';
import { formatDate, formatDuration } from '@/utils/format';
import { localize } from '@/utils/localize';

type Props = {
  video: VideoItem;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

export function VideoCard({ video, onPress, style }: Props) {
  const { i18n } = useTranslation();
  const duration = formatDuration(video.durationSeconds);
  const meta = [localize(video.category?.name, i18n.language), formatDate(video.publishedAt, i18n.language)]
    .filter(Boolean)
    .join(' · ');

  return (
    <Card onPress={onPress} style={[styles.row, style]} accessibilityLabel={video.title}>
      <View>
        <CoverImage uri={mediaUrl(video.thumbnailUrl)} icon="videocam" style={styles.thumb} />
        <View style={[StyleSheet.absoluteFill, styles.playWrap]} pointerEvents="none">
          <View style={styles.play}>
            <Ionicons name="play" size={16} color={colors.white} />
          </View>
        </View>
        {duration && (
          <View style={styles.duration}>
            <AppText variant="caption" weight="semibold" color={colors.white}>
              {duration}
            </AppText>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <AppText weight="semibold" numberOfLines={2}>
          {video.title}
        </AppText>
        {meta ? (
          <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
            {meta}
          </AppText>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm },
  thumb: { width: 116, height: 66, borderRadius: radius.sm },
  playWrap: { alignItems: 'center', justifyContent: 'center' },
  play: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(11,57,41,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  duration: {
    position: 'absolute',
    bottom: 4,
    end: 4,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 4,
    backgroundColor: 'rgba(0,0,0,0.7)',
  },
  body: { flex: 1, gap: 2 },
});
