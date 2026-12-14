import { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet } from 'react-native';
import { colors, spacing } from '@/theme';
import { AppHeader } from './AppHeader';
import { Screen } from './Screen';

type Props = { title: string; children: ReactNode };

export function FormLayout({ title, children }: Props) {
  return (
    <Screen style={{ backgroundColor: colors.white }}>
      <AppHeader showBack title={title} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.lg, gap: spacing.md },
});
