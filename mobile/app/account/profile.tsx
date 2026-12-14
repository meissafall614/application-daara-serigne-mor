import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { z } from 'zod';
import { RequireAuth } from '@/components/auth/RequireAuth';
import { PrimaryButton } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { FormLayout } from '@/components/ui/FormLayout';
import { TextField } from '@/components/ui/TextField';
import { useAuthStore } from '@/store/auth.store';
import { errorMessage } from '@/utils/errors';

export default function EditProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const updateProfile = useAuthStore((state) => state.updateProfile);
  const [serverError, setServerError] = useState<string | null>(null);

  const schema = useMemo(
    () =>
      z.object({
        fullName: z
          .string()
          .trim()
          .min(1, t('auth.errors.nameRequired'))
          .min(2, t('auth.errors.nameTooShort'))
          .max(120),
      }),
    [t],
  );
  type Values = z.infer<typeof schema>;

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { fullName: user?.fullName ?? '' } });

  const onSubmit = handleSubmit(async ({ fullName }) => {
    setServerError(null);
    try {
      await updateProfile(fullName);
      Alert.alert(t('account.saved'));
      router.back();
    } catch (error) {
      setServerError(errorMessage(error, t));
    }
  });

  return (
    <RequireAuth>
      <FormLayout title={t('account.profileTitle')}>
        {serverError && <ErrorBanner message={serverError} />}

        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              label={t('auth.fields.fullName')}
              icon="person-outline"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.fullName?.message}
              autoCapitalize="words"
              autoComplete="name"
              returnKeyType="done"
              onSubmitEditing={() => void onSubmit()}
            />
          )}
        />

        <TextField
          label={t('account.email')}
          icon="mail-outline"
          value={user?.email ?? ''}
          hint={t('account.emailHint')}
          editable={false}
          ltr
        />

        <PrimaryButton title={t('account.save')} onPress={onSubmit} loading={isSubmitting} />
      </FormLayout>
    </RequireAuth>
  );
}
