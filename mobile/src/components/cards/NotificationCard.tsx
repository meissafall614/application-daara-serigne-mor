import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import type { IconName } from '@/components/ui/icon';
import { colors, radius, spacing } from '@/theme';
import type { InboxNotification, NotificationType } from '@/types/api';
import { localize } from '@/utils/localize';
import { formatTimeAgo } from '@/utils/time-ago';

const ICONS: Record<NotificationType, IconName> = {
  brochure: 'book',
  video: 'play-circle',
  event: 'calendar',
  event_update: 'alert-circle',
  announcement: 'megaphone',
  prayer_schedule: 'time',
};

type Props = { notification: InboxNotification; onPress: () => void };

export function NotificationCard({ notification, onPress }: Props) {
  const { t, i18n } = useTranslation();
  const unread = !notification.isRead;
  const title = localize(notification.title, i18n.language);

  return (
    <Card onPress={onPress} style={unread ? styles.unread : undefined} accessibilityLabel={title}>
      <View style={styles.row}>
        <View style={[styles.icon, unread && styles.iconUnread]}>
          <Ionicons name={ICONS[notification.type]} size={20} color={unread ? colors.white : colors.primary} />
        </View>

        <View style={styles.body}>
          <AppText weight={unread ? 'bold' : 'semibold'} numberOfLines={2}>
            {title}
          </AppText>
          <AppText color={colors.textSecondary} numberOfLines={3}>
            {localize(notification.body, i18n.language)}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {formatTimeAgo(notification.createdAt, t, i18n.language)}
          </AppText>
        </View>

        {unread && <View style={styles.dot} />}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  unread: { borderColor: colors.primary, backgroundColor: '#F4F9F6' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, padding: spacing.md },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconUnread: { backgroundColor: colors.primary },
  body: { flex: 1, gap: 2 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.error, marginTop: spacing.xs },
});
