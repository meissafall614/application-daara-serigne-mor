import { ActivityIndicator, Pressable, StyleProp, StyleSheet, ViewStyle } from 'react-native';
import { colors, radius, spacing } from '@/theme';
import { AppText } from './AppText';

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

type Variant = 'primary' | 'secondary' | 'danger';

const PALETTE = {
  primary: { bg: colors.primary, border: colors.primary, pressed: colors.primaryDark, text: colors.white },
  secondary: { bg: colors.white, border: colors.primary, pressed: colors.primaryLight, text: colors.primary },
  danger: { bg: colors.error, border: colors.error, pressed: '#A93C3C', text: colors.white },
} as const;

function BaseButton({ variant, title, onPress, loading, disabled, style }: Props & { variant: Variant }) {
  const inactive = !!disabled || !!loading;
  const palette = PALETTE[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: pressed ? palette.pressed : palette.bg, borderColor: palette.border },
        inactive && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.text} />
      ) : (
        <AppText variant="subtitle" weight="semibold" color={palette.text}>
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

export const PrimaryButton = (props: Props) => <BaseButton variant="primary" {...props} />;
export const SecondaryButton = (props: Props) => <BaseButton variant="secondary" {...props} />;
export const DangerButton = (props: Props) => <BaseButton variant="danger" {...props} />;

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  disabled: { opacity: 0.5 },
});
