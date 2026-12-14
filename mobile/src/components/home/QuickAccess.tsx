import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import type { IconName } from '@/components/ui/icon';
import { colors, radius, spacing } from '@/theme';

type Key = 'library' | 'prayers' | 'videos' | 'events' | 'biography';

const ITEMS: Array<{ key: Key; icon: IconName; route: string }> = [
  { key: 'library', icon: 'book-outline', route: '/bibliotheque' },
  { key: 'prayers', icon: 'time-outline', route: '/prayer-times' },
  { key: 'videos', icon: 'play-circle-outline', route: '/videos' },
  { key: 'events', icon: 'calendar-outline', route: '/activites' },
  { key: 'biography', icon: 'person-circle-outline', route: '/biography' },
];

export function QuickAccess() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <View style={styles.row}>
      {ITEMS.map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="button"
          onPress={() => router.navigate(item.route)}
          style={styles.tile}
        >
          <View style={styles.icon}>
            <Ionicons name={item.icon} size={22} color={colors.primary} />
          </View>
          <AppText variant="caption" weight="semibold" numberOfLines={1} style={styles.label}>
            {t(`home.quick.${item.key}`)}
          </AppText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  tile: { flex: 1, alignItems: 'center', gap: spacing.xs },
  icon: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.md,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { textAlign: 'center' },
});
