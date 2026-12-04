import { Ionicons } from '@expo/vector-icons';
import { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { colors, spacing } from '@/theme';
import { AppText } from './AppText';
import { Screen } from './Screen';

type Props = {
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  children?: ReactNode;
};

export function PlaceholderScreen({ title, icon, children }: Props) {
  const { t } = useTranslation();
  return (
    <Screen>
      <View style={styles.center}>
        <Ionicons name={icon} size={48} color={colors.gold} />
        <AppText variant="title" weight="bold" color={colors.primary}>
          {title}
        </AppText>
        <AppText color={colors.textSecondary}>{t('common.comingSoon')}</AppText>
        {children}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
  },
});
