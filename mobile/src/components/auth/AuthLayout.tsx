import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { AppText } from '@/components/ui/AppText';
import { AppHeader } from '@/components/ui/AppHeader';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { Screen } from '@/components/ui/Screen';
import { colors, spacing } from '@/theme';

type Props = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthLayout({ title, subtitle, children, footer }: Props) {
  return (
    <Screen style={{ backgroundColor: colors.white }}>
      <AppHeader showBack />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.head}>
            <BrandLogo size={72} />
            <AppText variant="display" weight="bold" color={colors.primary} style={styles.center}>
              {title}
            </AppText>
            <AppText color={colors.textSecondary} style={styles.center}>
              {subtitle}
            </AppText>
          </View>

          <View style={styles.form}>{children}</View>
          {footer ? <View style={styles.footer}>{footer}</View> : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.lg },
  head: { alignItems: 'center', gap: spacing.sm },
  center: { textAlign: 'center' },
  form: { gap: spacing.md },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
});
