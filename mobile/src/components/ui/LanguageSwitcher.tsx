import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppLanguage, setAppLanguage } from '@/i18n';
import { colors, radius, spacing } from '@/theme';
import { AppText } from './AppText';

const OPTIONS: { code: AppLanguage; label: string }[] = [
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية' },
];

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  return (
    <View style={styles.row}>
      {OPTIONS.map(({ code, label }) => {
        const active = i18n.language === code;
        return (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => {
              if (!active) void setAppLanguage(code);
            }}
            style={[styles.pill, active && styles.pillActive]}
          >
            <AppText
              weight="semibold"
              color={active ? colors.white : colors.primary}
            >
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  pill: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.white,
  },
  pillActive: { backgroundColor: colors.primary },
});
