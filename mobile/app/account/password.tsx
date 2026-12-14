import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Alert, TextInput } from 'react-native';
import { z } from 'zod';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { PrimaryButton } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { FormLayout } from '@/components/ui/FormLayout';
import { TextField } from '@/components/ui/TextField';
import { useAuthStore } from '@/store/auth.store';
import { accountErrorMessage } from '@/utils/errors';

export default function ChangePasswordScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const changePassword = useAuthStore((state) => state.changePassword);
  const [serverError, setServerError] = useState<string | null>(null);
  const newRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);

  const schema = useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, t('auth.errors.passwordRequired')),
          newPassword: z
            .string()
            .min(8, t('auth.errors.passwordTooShort'))
            .max(128)
            .regex(/[A-Za-z]/, t('auth.errors.passwordWeak'))
            .regex(/\d/, t('auth.errors.passwordWeak')),
          confirmPassword: z.string().min(1, t('auth.errors.passwordRequired')),
        })
        .refine((values) => values.newPassword === values.confirmPassword, {
          path: ['confirmPassword'],
          message: t('auth.errors.passwordMismatch'),
        })
        .refine((values) => values.newPassword !== values.currentPassword, {
          path: ['newPassword'],
          message: t('account.errors.samePassword'),
        }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmit = handleSubmit(async ({ currentPassword, newPassword }) => {
    setServerError(null);
    try {
      await changePassword(currentPassword, newPassword);
      Alert.alert(t('account.passwordChanged'));
      router.back();
    } catch (error) {
      setServerError(accountErrorMessage(error, t));
    }
  });

  return (
    <RequireAuth>
      <FormLayout title={t('account.passwordTitle')}>
        {serverError && <ErrorBanner message={serverError} />}

        <Controller
          control={control}
          name="currentPassword"
          render={({ field: { onChange, onBlur, value, ref } }) => (
            <TextField
              ref={ref}
              label={t('account.currentPassword')}
              icon="lock-closed-outline"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.currentPassword?.message}
              secureToggle
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="current-password"
              returnKeyType="next"
              onSubmitEditing={() => newRef.current?.focus()}
              ltr
            />
          )}
        />

        <Controller
          control={control}
          name="newPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              ref={newRef}
              label={t('account.newPassword')}
              icon="key-outline"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.newPassword?.message}
              hint={t('auth.passwordHint')}
              secureToggle
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              returnKeyType="next"
              onSubmitEditing={() => confirmRef.current?.focus()}
              ltr
            />
          )}
        />

        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              ref={confirmRef}
              label={t('account.confirmNewPassword')}
              icon="key-outline"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.confirmPassword?.message}
              secureToggle
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              returnKeyType="done"
              onSubmitEditing={() => void onSubmit()}
              ltr
            />
          )}
        />

        <PrimaryButton title={t('account.save')} onPress={onSubmit} loading={isSubmitting} />
      </FormLayout>
    </RequireAuth>
  );
}
