import type { TFunction } from 'i18next';
import { z } from 'zod';

const email = (t: TFunction) =>
  z.string().trim().min(1, t('auth.errors.emailRequired')).email(t('auth.errors.emailInvalid'));

export const makeLoginSchema = (t: TFunction) =>
  z.object({
    email: email(t),
    password: z.string().min(1, t('auth.errors.passwordRequired')),
  });

export type LoginValues = z.infer<ReturnType<typeof makeLoginSchema>>;

/** Mêmes règles que le serveur : 8 à 128 caractères, une lettre latine et un chiffre. */
export const makeRegisterSchema = (t: TFunction) =>
  z
    .object({
      fullName: z
        .string()
        .trim()
        .min(1, t('auth.errors.nameRequired'))
        .min(2, t('auth.errors.nameTooShort'))
        .max(120),
      email: email(t),
      password: z
        .string()
        .min(8, t('auth.errors.passwordTooShort'))
        .max(128)
        .regex(/[A-Za-z]/, t('auth.errors.passwordWeak'))
        .regex(/\d/, t('auth.errors.passwordWeak')),
      confirmPassword: z.string().min(1, t('auth.errors.passwordRequired')),
      acceptTerms: z.boolean().refine((value) => value, { message: t('auth.errors.termsRequired') }),
    })
    .refine((values) => values.password === values.confirmPassword, {
      path: ['confirmPassword'],
      message: t('auth.errors.passwordMismatch'),
    });

export type RegisterValues = z.infer<ReturnType<typeof makeRegisterSchema>>;
