import { zodResolver } from '@hookform/resolvers/zod';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, View } from 'react-native';
import { z } from 'zod';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { AppText } from '@/components/ui/AppText';
import { DangerButton } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { FormLayout } from '@/components/ui/FormLayout';
import { TextField } from '@/components/ui/TextField';
import { useAuthStore } from '@/store/auth.store';
import { colors, radius, spacing } from '@/theme';
import { accountErrorMessage } from '@/utils/errors';

export default function DeleteAccountScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const deleteAccount = useAuthStore((state) => state.deleteAccount);
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(
    () => z.object({ password: z.string().min(1, t('auth.errors.passwordRequired')) }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { password: '' } });

  const onSubmit = handleSubmit(async ({ password }) => {
    setServerError(null);
    try {
      await deleteAccount(password);
      router.replace('/');
      Alert.alert(t('account.deleted'));
    } catch (error) {
      setServerError(accountErrorMessage(error, t));
    }
  });

  const confirm = () =>
    Alert.alert(t('account.deleteTitle'), t('account.deleteWarning'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('account.deleteConfirm'), style: 'destructive', onPress: () => void onSubmit() },
    ]);

  return (
    <RequireAuth>
      <FormLayout title={t('account.deleteTitle')}>
        <View style={styles.warning}>
          <Ionicons name="warning-outline" size={28} color={colors.error} />
          <AppText style={styles.warningText}>{t('account.deleteWarning')}</AppText>
        </View>

        {user && user.role !== 'member' ? (
          <AppText color={colors.textSecondary}>{t('account.staffNotice')}</AppText>
        ) : (
          <>
            {serverError && <ErrorBanner message={serverError} />}

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, onBlur, value } }) => (
                <TextField
                  label={t('account.deletePassword')}
                  icon="lock-closed-outline"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                  secureToggle
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="current-password"
                  returnKeyType="done"
                  onSubmitEditing={confirm}
                  ltr
                />
              )}
            />

            <DangerButton title={t('account.deleteConfirm')} onPress={confirm} loading={isSubmitting} />
          </>
        )}
      </FormLayout>
    </RequireAuth>
  );
}

const styles = StyleSheet.create({
  warning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: '#FBEAEA',
  },
  warningText: { flex: 1 },
});
