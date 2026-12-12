import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { colors, radius, spacing } from '@/theme';
import type { AnnouncementItem } from '@/types/api';
import { formatDate } from '@/utils/format';
import { localize } from '@/utils/localize';

type Props = { announcement: AnnouncementItem; style?: StyleProp<ViewStyle> };

/** Un toucher déplie ou replie le texte. */
export function AnnouncementCard({ announcement, style }: Props) {
  const { t, i18n } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const title = localize(announcement.title, i18n.language);

  return (
    <Card onPress={() => setExpanded((value) => !value)} style={style} accessibilityLabel={title}>
      <View style={styles.row}>
        <View style={styles.icon}>
          <Ionicons
            name={announcement.isPinned ? 'pin' : 'megaphone-outline'}
            size={20}
            color={colors.primary}
          />
        </View>

        <View style={styles.body}>
          {announcement.isPinned && <Chip label={t('announcements.pinned')} tone="gold" />}
          <AppText weight="semibold">{title}</AppText>
          <AppText color={colors.textSecondary} numberOfLines={expanded ? undefined : 3}>
            {localize(announcement.body, i18n.language)}
          </AppText>
          <AppText variant="caption" color={colors.textSecondary}>
            {formatDate(announcement.publishedAt, i18n.language)}
          </AppText>
        </View>

        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={18}
          color={colors.textSecondary}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md, padding: spacing.md },
  icon: {
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { flex: 1, gap: 2 },
});
