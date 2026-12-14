import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { PrimaryButton, SecondaryButton } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { spacing } from '@/theme';

/** Affiché à un visiteur sur une rubrique réservée aux membres. */
export function SignInRequired() {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <View>
      <EmptyState
        icon="lock-closed-outline"
        title={t('common.signInRequired')}
        description={t('common.signInRequiredText')}
      />
      <View style={styles.buttons}>
        <PrimaryButton title={t('welcome.signIn')} onPress={() => router.push('/login')} />
        <SecondaryButton title={t('welcome.createAccount')} onPress={() => router.push('/register')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  buttons: { gap: spacing.sm, paddingHorizontal: spacing.lg },
});
