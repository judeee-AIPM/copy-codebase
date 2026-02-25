/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from 'zod';

import { mockI18n, TFunction } from '@/i18n/types';

export const businessInformationFormSchema = (
  i18n: TFunction<'auth.signup.steps.business_info'>
) =>
  z.object({
    business_name: z
      .string({
        message: i18n('validation.name.required')
      })
      .min(2, { message: i18n('validation.name.min') }),

    country_iso: z.string({
      required_error: i18n('validation.country.required')
    }),

    business_type: z.string({ message: i18n('validation.type.required') }),

    phone_number: z
      .string({ message: i18n('validation.mobile.required') })
      .min(1, { message: i18n('validation.mobile.required') })
  });

export const personalInformationFormSchema = (
  i18n: TFunction<'auth.signup.steps.personal_info'>
) =>
  z.object({
    first_name: z
      .string({ message: i18n('validation.first_name.required') })
      .min(2, { message: i18n('validation.first_name.min') }),
    last_name: z
      .string({ message: i18n('validation.last_name.required') })
      .min(2, { message: i18n('validation.last_name.min') }),
    middle_name: z.string().optional(),
    email: z.string({ message: i18n('validation.email.required') }).email({
      message: i18n('validation.email.invalid')
    }),
    password: z
      .string({ required_error: i18n('validation.password.required') })
      .min(8, { message: i18n('validation.password.min') })
      .refine((val) => /\d/.test(val), {
        message: i18n('validation.password.number')
      })
      .refine((val) => /[a-z]/.test(val) && /[A-Z]/.test(val), {
        message: i18n('validation.password.case')
      })
      .refine((val) => /[^a-zA-Z0-9]/.test(val), {
        message: i18n('validation.password.special_character')
      })
  });

const businessInformationSchema = businessInformationFormSchema(mockI18n);
export type BusinessInformationFormValue = z.infer<
  typeof businessInformationSchema
>;

const personalInformationSchema = personalInformationFormSchema(mockI18n);
export type PersonalInformationFormValue = z.infer<
  typeof personalInformationSchema
>;
