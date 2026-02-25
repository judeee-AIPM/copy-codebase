/* eslint-disable @typescript-eslint/no-unused-vars */

import { z } from 'zod';

import { TFunction, mockI18n } from '@/i18n/types';

export const loginFormSchema = (i18n: TFunction<'auth.login.login_form'>) =>
  z.object({
    email: z
      .string({ required_error: i18n('validation.email.required') })
      .email({ message: i18n('validation.email.invalid') }),
    password: z
      .string({
        required_error: i18n('validation.password.required')
      })
      .min(2, { message: i18n('validation.password.min') })
  });

const loginSchema = loginFormSchema(mockI18n);
export type LoginFormValue = z.infer<typeof loginSchema>;
