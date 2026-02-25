/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from 'zod';

import { CountriesPhone } from '@/constants/countries-phone';
import { TFunction, mockI18n } from '@/i18n/types';

export const inviteDirectorFormSchema = (
  i18n: TFunction<'settings.business.directors.invited.invite_director'>
) =>
  z.object({
    firstName: z
      .string({ message: i18n('validation.first_name.required') })
      .min(2, { message: i18n('validation.first_name.min') }),
    lastName: z
      .string({ message: i18n('validation.last_name.required') })
      .min(2, { message: i18n('validation.last_name.min') }),
    email: z.string({ message: i18n('validation.email.required') }).email({
      message: i18n('validation.email.invalid')
    })
  });

const inviteDirectorSchema = inviteDirectorFormSchema(mockI18n);

export type InviteDirectorFormValue = z.infer<typeof inviteDirectorSchema>;
