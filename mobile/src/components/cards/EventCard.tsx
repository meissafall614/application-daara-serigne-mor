import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Chip, ChipTone } from '@/components/ui/Chip';
import { CoverImage } from '@/components/ui/CoverImage';
import { mediaUrl } from '@/services/config';
import { colors, radius, spacing } from '@/theme';
import type { EventItem, EventStatus } from '@/types/api';
import { formatDay, formatMonthShort, formatTime } from '@/utils/format';
import { localize } from '@/utils/localize';

type Props = {
  event: EventItem;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
};

const STATUS_TONE: Record<EventStatus, ChipTone> = {
  upcoming: 'primary',
  ongoing: 'success',
  finished: 'neutral',
  cancelled: 'danger',
};

export function EventCard({ event, onPress, style }: Props) {
  const { t, i18n } = useTranslation();
  const start = new Date(event.startsAt);
  const title = localize(event.title, i18n.language);
  const inactive = event.eventStatus === 'finished' || event.eventStatus === 'cancelled';

  return (
    <Card onPress={onPress} style={[styles.row, style]} accessibilityLabel={title}>
      <View style={[styles.date, inactive && styles.dateInactive]}>
        <AppText variant="title" weight="bold" color={colors.white}>
          {formatDay(start, i18n.language)}
        </AppText>
        <AppText variant="caption" weight="semibold" color={colors.gold}>
          {formatMonthShort(start, i18n.language)}
        </AppText>
      </View>

      <View style={styles.body}>
        <AppText weight="semibold" numberOfLines={2}>
          {title}
        </AppText>
        <View style={styles.meta}>
          <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
          <AppText variant="caption" color={colors.textSecondary} numberOfLines={1} style={styles.metaText}>
            {event.locationName}
          </AppText>
        </View>
        <View style={styles.meta}>
          <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
          <AppText variant="caption" color={colors.textSecondary}>
            {formatTime(start, i18n.language)}
          </AppText>
        </View>
        {event.eventStatus !== 'upcoming' && (
          <Chip label={t(`events.status.${event.eventStatus}`)} tone={STATUS_TONE[event.eventStatus]} />
        )}
      </View>

      {event.posterUrl && <CoverImage uri={mediaUrl(event.posterUrl)} icon="calendar" style={styles.poster} />}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.sm },
  date: {
    width: 56,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
  },
  dateInactive: { backgroundColor: colors.textSecondary },
  body: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  metaText: { flexShrink: 1 },
  poster: { width: 64, height: 64, borderRadius: radius.sm },
});
