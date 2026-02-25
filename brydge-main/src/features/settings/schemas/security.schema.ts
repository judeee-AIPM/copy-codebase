/* eslint-disable @typescript-eslint/no-unused-vars */

import { z } from 'zod';

import { TFunction, mockI18n } from '@/i18n/types';

export const changePinFormSchema = (
  i18n: TFunction<'settings.personal.security.change_pin'>
) =>
  z
    .object({
      currentPin: z
        .string({ message: i18n('validation.current_pin.required') })
        .min(6, { message: i18n('validation.current_pin.required') }),
      newPin: z
        .string({ message: i18n('validation.new_pin.required') })
        .min(6, { message: i18n('validation.new_pin.required') }),
      confirmNewPin: z.string({
        message: i18n('validation.confirm_new_pin.required')
      })
    })
    .refine((data) => data.newPin === data.confirmNewPin, {
      message: i18n('validation.confirm_new_pin.no_match'),
      path: ['confirmNewPin']
    });

const changePinSchema = changePinFormSchema(mockI18n);
export type ChangePinFormValue = z.infer<typeof changePinSchema>;

export const changePasswordFormSchema = (
  i18n: TFunction<'settings.personal.security.change_password'>
) =>
  z.object({
    currentPassword: z
      .string({ message: i18n('validation.current_password.required') })
      .min(2, { message: i18n('validation.current_password.min') }),
    newPassword: z
      .string({ required_error: i18n('validation.new_password.required') })
      .min(8, { message: i18n('validation.new_password.min') })
      .refine((val) => /\d/.test(val), {
        message: i18n('validation.new_password.number')
      })
      .refine((val) => /[a-z]/.test(val) && /[A-Z]/.test(val), {
        message: i18n('validation.new_password.case')
      })
      .refine((val) => /[^a-zA-Z0-9]/.test(val), {
        message: i18n('validation.new_password.special_character')
      })
  });

const changePasswordSchema = changePasswordFormSchema(mockI18n);
export type ChangePasswordFormValue = z.infer<typeof changePasswordSchema>;
