import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { AppText } from '@/components/ui/AppText';
import { Screen } from '@/components/ui/Screen';
import { colors, spacing } from '@/theme';

const SECTIONS = ['data', 'use', 'control', 'contact'] as const;

export default function PrivacyScreen() {
  const { t } = useTranslation();

  return (
    <Screen>
      <AppHeader showBack title={t('privacyScreen.title')} />
      <ScrollView contentContainerStyle={styles.content}>
        {SECTIONS.map((section) => (
          <View key={section} style={styles.block}>
            <AppText variant="subtitle" weight="bold" color={colors.primaryDark}>
              {t(`privacyScreen.${section}Title`)}
            </AppText>
            <AppText>{t(`privacyScreen.${section}Text`)}</AppText>
          </View>
        ))}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  block: { gap: spacing.xs },
});
