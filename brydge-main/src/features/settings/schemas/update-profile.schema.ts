/* eslint-disable @typescript-eslint/no-unused-vars */
import { isValidPhoneNumber } from 'libphonenumber-js';
import { z } from 'zod';

import { CountriesPhone } from '@/constants/countries-phone';
import { TFunction, mockI18n } from '@/i18n/types';

export const updateProfileFormSchema = (
  i18n: TFunction<'settings.personal.profile.update_profile'>
) =>
  z.object({
    // firstName: z
    //   .string({ message: i18n('validation.first_name.required') })
    //   .min(2, { message: i18n('validation.first_name.min') }),
    // lastName: z
    //   .string({ message: i18n('validation.last_name.required') })
    //   .min(2, { message: i18n('validation.last_name.min') }),
    // email: z
    //   .string({ message: i18n('validation.email_address.required') })
    //   .email({
    //     message: i18n('validation.email_address.invalid')
    //   }),
    mobileNumber: z
      .string({ message: i18n('validation.mobile_number.required') })
      .refine(isValidPhoneNumber, {
        message: i18n('validation.mobile_number.invalid')
      })
      .refine(
        (phone) =>
          CountriesPhone.some((country) => phone.startsWith(country.dialCode)),
        { message: i18n('validation.mobile_number.not_supported') }
      )
  });

const updateProfileSchema = updateProfileFormSchema(mockI18n);

export type UpdateProfileFormValue = z.infer<typeof updateProfileSchema>;
