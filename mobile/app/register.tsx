import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { TextInput } from 'react-native';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { AppText } from '@/components/ui/AppText';
import { PrimaryButton } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import { ErrorBanner } from '@/components/ui/ErrorBanner';
import { LinkText } from '@/components/ui/LinkText';
import { TextField } from '@/components/ui/TextField';
import { makeRegisterSchema, RegisterValues } from '@/features/auth/schemas';
import { useAuthStore } from '@/store/auth.store';
import { colors } from '@/theme';
import { authErrorMessage } from '@/utils/errors';

export default function RegisterScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const signUp = useAuthStore((state) => state.signUp);
  const [serverError, setServerError] = useState<string | null>(null);

  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const confirmRef = useRef<ComponentRef<typeof TextInput>>(null);

  const schema = useMemo(() => makeRegisterSchema(t), [t]);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '', acceptTerms: false },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await signUp({ fullName: values.fullName, email: values.email, password: values.password });
      router.replace('/');
    } catch (error) {
      setServerError(authErrorMessage(error, t));
    }
  });

  return (
    <AuthLayout
      title={t('auth.register.title')}
      subtitle={t('auth.register.subtitle')}
      footer={
        <>
          <AppText color={colors.textSecondary}>{t('auth.register.haveAccount')}</AppText>
          <LinkText onPress={() => router.replace('/login')}>{t('auth.register.loginLink')}</LinkText>
        </>
      }
    >
      {serverError && <ErrorBanner message={serverError} />}

      <Controller
        control={control}
        name="fullName"
        render={({ field: { onChange, onBlur, value, ref } }) => (
          <TextField
            ref={ref}
            label={t('auth.fields.fullName')}
            icon="person-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.fullName?.message}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            returnKeyType="next"
            onSubmitEditing={() => emailRef.current?.focus()}
          />
        )}
      />

      <Controller
        control={control}
        name="email"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            ref={emailRef}
            label={t('auth.fields.email')}
            icon="mail-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.email?.message}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            ltr
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            ref={passwordRef}
            label={t('auth.fields.password')}
            icon="lock-closed-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
            hint={t('auth.passwordHint')}
            secureToggle
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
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
            label={t('auth.fields.confirmPassword')}
            icon="lock-closed-outline"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirmPassword?.message}
            secureToggle
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="done"
            onSubmitEditing={() => void onSubmit()}
            ltr
          />
        )}
      />

      <Controller
        control={control}
        name="acceptTerms"
        render={({ field: { onChange, value } }) => (
          <Checkbox
            checked={value}
            onChange={onChange}
            label={t('auth.terms')}
            error={errors.acceptTerms?.message}
          />
        )}
      />

      <PrimaryButton title={t('auth.register.submit')} onPress={onSubmit} loading={isSubmitting} />
    </AuthLayout>
  );
}
