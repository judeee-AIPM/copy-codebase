/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from 'zod';

import { TFunction, mockI18n } from '@/i18n/types';

const itemDetailSchema = (
  i18n: TFunction<'invoices.new_invoice.new_invoice_form'>
) =>
  z.object({
    item: z
      .string({ required_error: i18n('validation.item_details.item.min') })
      .min(2, {
        message: i18n('validation.item_details.item.min')
      }),
    unit_price: z.number({ coerce: true }).min(0, {
      message: i18n('validation.item_details.price_per_unit.min')
    }),
    hs_code: z.string().optional(),
    quantity: z.coerce.number().min(1, {
      message: i18n('validation.item_details.quanitity.min')
    })
  });

export const createInvoiceFormSchema = (
  i18n: TFunction<'invoices.new_invoice.new_invoice_form'>
) =>
  z.object({
    invoice_items: z.array(itemDetailSchema(i18n), {
      required_error: i18n('validation.item_details.required')
    }),

    applied_taxes: z
      .array(z.string(), {
        required_error: i18n('validation.taxes.required')
      })
      .min(0, {
        message: i18n('validation.taxes.min')
      }),

    issued_date: z.date({ coerce: true }).refine((d) => d <= new Date(), {
      message: 'Issue date cannot be in the future'
    }),
    discount: z
      .preprocess(
        (val) => {
          if (val === '' || val === null || val === undefined) return undefined;
          const n = typeof val === 'string' ? Number(val) : (val as number);
          return Number.isFinite(n) ? n : undefined;
        },
        z.number().min(0, { message: i18n('validation.discount.min') })
      )
      .optional(),
    currency: z.string({
      required_error: i18n('validation.currency.required')
    }),
    discount_type: z.enum(['percent', 'fixed']).optional(),
    due_date: z.date({ coerce: true }),
    description: z.string().max(200, {
      message: i18n('validation.description.max')
    }),
    customer_id: z.string({
      required_error: i18n('validation.customer.required')
    })
  });

const createInvoiceSchema = createInvoiceFormSchema(mockI18n);

export type CreateInvoiceFormValue = z.infer<typeof createInvoiceSchema>;
