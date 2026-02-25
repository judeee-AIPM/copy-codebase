/* eslint-disable @typescript-eslint/no-unused-vars */
import { boolean, z } from 'zod';

import { TFunction, mockI18n } from '@/i18n/types';

export const createTaxFormSchema = (
  i18n: TFunction<'invoices.new_tax.new_tax_form'>
) =>
  z.object({
    tax_title: z
      .string({ required_error: i18n('validation.title.required') })
      .min(2, { message: i18n('validation.title.min') }),
    tax_rate: z
      .number({
        coerce: true,
        required_error: i18n('validation.rate.required')
      })
      .min(0, { message: i18n('validation.rate.min') }),
    business_id: z
      .string({ required_error: i18n('validation.business.required') })
      .uuid({ message: i18n('validation.business.invalid') }),
    tax_type: z
      .string({ required_error: i18n('validation.type.required') })
      .min(1, { message: i18n('validation.type.min') })
  });

const createTaxSchema = createTaxFormSchema(mockI18n);

export type CreateTaxFormValue = z.infer<typeof createTaxSchema>;
