/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from 'zod';

import { CountriesPhone } from '@/constants/countries-phone';
import { TFunction, mockI18n } from '@/i18n/types';

export const updateBusinessDetailsFormSchema = (
  i18n: TFunction<'settings.business.details.update_business_details'>
) =>
  z.object({
    name: z
      .string({ message: i18n('validation.business_name.required') })
      .min(2, { message: i18n('validation.business_name.min') }),
    industry: z
      .string({ message: i18n('validation.industry.required') })
      .min(2, { message: i18n('validation.industry.min') }),
    type: z
      .string({ message: i18n('validation.business_type.required') })
      .min(2, { message: i18n('validation.business_type.min') })
  });

const updateBusinessDetailsSchema = updateBusinessDetailsFormSchema(mockI18n);

export type UpdateBusinessDetailsFormValue = z.infer<
  typeof updateBusinessDetailsSchema
>;
