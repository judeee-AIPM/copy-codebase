/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from 'zod';

import { TFunction, mockI18n } from '@/i18n/types';

export const updateBusinessAddressFormSchema = (
  i18n: TFunction<'settings.business.details.update_business_address'>
) =>
  z.object({
    country: z
      .string({ message: i18n('validation.country.required') })
      .min(2, { message: i18n('validation.country.min') }),
    street: z
      .string({ message: i18n('validation.street.required') })
      .min(2, { message: i18n('validation.street.min') }),
    houseNumber: z
      .string({ message: i18n('validation.house.required') })
      .min(1, { message: i18n('validation.house.min') }),
    city: z
      .string({ message: i18n('validation.city.required') })
      .min(2, { message: i18n('validation.city.min') }),
    state: z
      .string({ message: i18n('validation.state.required') })
      .min(2, { message: i18n('validation.state.min') }),
    zipCode: z
      .string({ message: i18n('validation.zip.required') })
      .min(2, { message: i18n('validation.zip.min') }),
    utilityBill: z
      .string({ message: i18n('validation.utility.required') })
      .min(2, { message: i18n('validation.utility.min') })
  });

const updateBusinessAddressSchema = updateBusinessAddressFormSchema(mockI18n);
export type UpdateBusinessAddressFormValue = z.infer<
  typeof updateBusinessAddressSchema
>;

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
