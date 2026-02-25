/* eslint-disable @typescript-eslint/no-unused-vars */
import { isValidPhoneNumber } from 'libphonenumber-js';
import { z } from 'zod';

import { CountriesPhone } from '@/constants/countries-phone';
import { TFunction, mockI18n } from '@/i18n/types';

export const mobileMoneyFormSchema = (
  i18n: TFunction<'wallets.mobile_money'>
) =>
  z.object({
    amount: z
      .number({
        coerce: true,
        required_error: i18n('validation.amount.required')
      })
      .min(1, { message: i18n('validation.amount.min') }),
    mobileNumber: z
      .string({ message: i18n('validation.mobile_number.required') })
      .refine(isValidPhoneNumber, {
        message: i18n('validation.mobile_number.invalid')
      })
      .refine(
        (phone) =>
          CountriesPhone.some((country) => phone.startsWith(country.dialCode)),
        { message: i18n('validation.mobile_number.not_supported') }
      ),
    description: z
      .string({ message: i18n('validation.description.required') })
      .min(2, { message: i18n('validation.description.min') })
  });

const mobileMoneySchema = mobileMoneyFormSchema(mockI18n);

export type MobileMoneyFormValue = z.infer<typeof mobileMoneySchema>;
