import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { ColorValue } from 'react-native';
import { useUnreadCount } from '@/features/notifications/api';
import { useAuthStore } from '@/store/auth.store';
import { colors, getFontFamily } from '@/theme';

type IconName = keyof typeof Ionicons.glyphMap;

const icon =
  (active: IconName, inactive: IconName) =>
  ({ focused, color, size }: { focused: boolean; color: ColorValue; size: number }) =>
    (
      <Ionicons
        name={focused ? active : inactive}
        size={size}
        color={typeof color === 'string' ? color : colors.textSecondary}
      />
    );

export default function TabsLayout() {
  const { t, i18n } = useTranslation();
  const status = useAuthStore((state) => state.status);
  const welcomeSeen = useAuthStore((state) => state.welcomeSeen);
  const unread = useUnreadCount().data ?? 0;

  // Premier lancement : écran de bienvenue (connexion, inscription ou mode visiteur)
  if (!welcomeSeen && status !== 'authenticated') return <Redirect href="/welcome" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: getFontFamily(i18n.language, 'semibold'), fontSize: 12 },
        tabBarBadgeStyle: { backgroundColor: colors.error },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), tabBarIcon: icon('home', 'home-outline') }}
      />
      <Tabs.Screen
        name="bibliotheque"
        options={{ title: t('tabs.library'), tabBarIcon: icon('book', 'book-outline') }}
      />
      <Tabs.Screen
        name="activites"
        options={{ title: t('tabs.activities'), tabBarIcon: icon('calendar', 'calendar-outline') }}
      />
      <Tabs.Screen
        name="profil"
        options={{
          title: t('tabs.profile'),
          tabBarIcon: icon('person', 'person-outline'),
          tabBarBadge: unread > 0 ? (unread > 99 ? '99+' : unread) : undefined,
        }}
      />
    </Tabs>
  );
}
