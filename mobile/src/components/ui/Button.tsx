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

type BaseProps = Props & { variant: 'primary' | 'secondary' };

function BaseButton({ variant, title, onPress, loading, disabled, style }: BaseProps) {
  const inactive = !!disabled || !!loading;
  const primary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: !!loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        primary ? styles.primary : styles.secondary,
        pressed && (primary ? styles.primaryPressed : styles.secondaryPressed),
        inactive && styles.disabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={primary ? colors.white : colors.primary} />
      ) : (
        <AppText
          variant="subtitle"
          weight="semibold"
          color={primary ? colors.white : colors.primary}
        >
          {title}
        </AppText>
      )}
    </Pressable>
  );
}

export const PrimaryButton = (props: Props) => <BaseButton variant="primary" {...props} />;
export const SecondaryButton = (props: Props) => <BaseButton variant="secondary" {...props} />;

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  primaryPressed: { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark },
  secondary: { backgroundColor: colors.white, borderColor: colors.primary },
  secondaryPressed: { backgroundColor: colors.primaryLight },
  disabled: { opacity: 0.5 },
});
