import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { ColorValue } from 'react-native';
import { colors, getFontFamily } from '@/theme';

type IconName = keyof typeof Ionicons.glyphMap;

const icon =
  (active: IconName, inactive: IconName) =>
  ({ focused, color, size }: { focused: boolean; color: ColorValue; size: number }) => (
    <Ionicons
      name={focused ? active : inactive}
      size={size}
      color={typeof color === 'number' || color == null ? undefined : color}
    />
  );

export default function TabsLayout() {
  const { t, i18n } = useTranslation();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.white, borderTopColor: colors.border },
        tabBarLabelStyle: { fontFamily: getFontFamily(i18n.language, 'semibold'), fontSize: 12 },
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
        options={{ title: t('tabs.profile'), tabBarIcon: icon('person', 'person-outline') }}
      />
    </Tabs>
  );
}
