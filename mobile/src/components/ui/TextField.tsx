import { Ionicons } from '@expo/vector-icons';
import { type ComponentRef, forwardRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  I18nManager,
  Pressable,
  StyleProp,
  StyleSheet,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { colors, getFontFamily, radius, spacing } from '@/theme';
import { AppText } from './AppText';
import type { IconName } from './icon';

type Props = Omit<TextInputProps, 'style' | 'secureTextEntry'> & {
  label: string;
  error?: string;
  hint?: string;
  icon?: IconName;
  /** Champ mot de passe avec bouton afficher / masquer. */
  secureToggle?: boolean;
  /** Saisie de gauche à droite même dans une interface arabe (e-mail, mot de passe). */
  ltr?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
};

export const TextField = forwardRef<ComponentRef<typeof TextInput>, Props>(function TextField(
  { label, error, hint, icon, secureToggle, ltr, containerStyle, onFocus, onBlur, ...inputProps },
  ref,
) {
  const { t, i18n } = useTranslation();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const borderColor = error ? colors.error : focused ? colors.primary : colors.border;

  return (
    <View style={containerStyle}>
      <AppText variant="body" weight="semibold" style={styles.label}>
        {label}
      </AppText>

      <View style={[styles.field, { borderColor }]}>
        {icon && <Ionicons name={icon} size={20} color={focused ? colors.primary : colors.textSecondary} />}

        <TextInput
          ref={ref}
          {...inputProps}
          secureTextEntry={!!secureToggle && !revealed}
          placeholderTextColor={colors.textSecondary}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[
            styles.input,
            {
              fontFamily: getFontFamily(i18n.language, 'regular'),
              textAlign: I18nManager.isRTL ? 'right' : 'left',
              writingDirection: ltr ? 'ltr' : undefined,
            },
          ]}
        />

        {secureToggle && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={revealed ? t('auth.hidePassword') : t('auth.showPassword')}
            hitSlop={8}
            onPress={() => setRevealed((value) => !value)}
          >
            <Ionicons name={revealed ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>

      {error ? (
        <AppText variant="caption" color={colors.error} style={styles.message}>
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" color={colors.textSecondary} style={styles.message}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  label: { marginBottom: spacing.xs },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 50,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    backgroundColor: colors.white,
  },
  input: { flex: 1, fontSize: 16, color: colors.text, paddingVertical: spacing.sm },
  message: { marginTop: spacing.xs },
});
