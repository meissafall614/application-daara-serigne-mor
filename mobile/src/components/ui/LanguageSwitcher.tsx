import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { syncLanguageChoice } from '@/features/preferences/language-sync';
import { AppLanguage, setAppLanguage } from '@/i18n';
import { colors, radius, spacing } from '@/theme';
import { AppText } from './AppText';

const OPTIONS: { code: AppLanguage; label: string }[] = [
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية' },
];

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const [busy, setBusy] = useState(false);

  const choose = async (code: AppLanguage) => {
    if (busy || i18n.language === code) return;
    setBusy(true);
    try {
      await syncLanguageChoice(code);
      await setAppLanguage(code);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.row}>
      {OPTIONS.map(({ code, label }) => {
        const active = i18n.language === code;
        return (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityState={{ selected: active, busy }}
            onPress={() => void choose(code)}
            style={[styles.pill, active && styles.pillActive]}
          >
            <AppText weight="semibold" color={active ? colors.white : colors.primary}>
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
