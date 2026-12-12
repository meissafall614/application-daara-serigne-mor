import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { useAuthStore } from '@/store/auth.store';
import { colors, spacing } from '@/theme';

export function HomeHeader() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);

  return (
    <View style={styles.row}>
      <BrandLogo size={40} />
      <AppText variant="subtitle" weight="bold" color={colors.primary} numberOfLines={1} style={styles.name}>
        {t('app.name')}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t('tabs.profile')}
        onPress={() => router.navigate('/profil')}
        style={styles.avatar}
      >
        {user ? (
          <AppText weight="bold" color={colors.white}>
            {user.fullName.trim().charAt(0).toUpperCase()}
          </AppText>
        ) : (
          <Ionicons name="person" size={18} color={colors.white} />
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
