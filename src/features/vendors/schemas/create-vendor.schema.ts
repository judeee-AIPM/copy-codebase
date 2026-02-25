import { z } from 'zod';

import { PaymentMethods } from '@/features/payments/types/enums';
// import { convertCamelCaseToSnakeCase } from '@/features/payments/utils';
// import { getCurrencyValidations } from '@/features/payments/utils/payment-method';
import { mockI18n } from '@/i18n/types';
import { Currencies } from '@/types/currency';

export const createVendorFormSchema = (i18n: any) => {
  const baseSchema = z.object({
    vendor_type: z.enum(['individual', 'corporate']),
    email: z
      .string({
        required_error: i18n('validation.email.required')
      })
      .email(),
    street: z.optional(z.string()),
    city: z.optional(z.string()),
    state: z.optional(z.string()),
    zip_code: z.optional(z.string()),
    bank_name: z
      .string({ required_error: i18n('validation.bank_name.required') })
      .optional(),
    bank_code: z.string().optional(),
    swift_code: z.string().optional(),
    account_name: z
      .string({ required_error: i18n('validation.bank_name.required') })
      .min(4)
      .optional(),
    account_number: z
      .string({ required_error: i18n('validation.account_name.required') })
      .optional(),

    // bank code starts as optional
    iban: z.string().optional(),
    mobile_money_operator: z.string().optional(),
    mobile_number: z
      .string({ required_error: i18n('validation.account_name.required') })
      .optional(),
    country: z
      .string({ required_error: i18n('validation.country.required') })
      .optional(),
    // .default(Currencies.NGN),
    currency: z
      .string({ required_error: i18n('validation.country.required') })
      .default(Currencies.NGN)
      .optional(),
    paymentMethod: z
      .enum([PaymentMethods.bank, PaymentMethods.mobile_money])
      .default(PaymentMethods.bank)
      .optional()
  });

  return baseSchema.and(
    z.union([
      // Individual requirements
      z.object({
        vendor_type: z.literal('individual'),
        first_name: z.string({
          required_error: i18n('validation.first_name.required')
        }),
        last_name: z.string({
          required_error: i18n('validation.last_name.required')
        })
      }),
      // corporate requirements
      z.object({
        vendor_type: z.literal('corporate'),
        name: z.string({
          required_error: i18n('validation.name.required')
        })
      })
    ])
  );
};
// .superRefine((data, ctx) => {
//   // If currency is NGN, bank code must be present
//   // if (data.currency === Currencies.NGN) {
//   //   ctx.addIssue({
//   //     code: z.ZodIssueCode.custom,
//   //     message: i18n('validation.bank_code.required'),
//   //     path: ["bankCode"]
//   //   });
//   // }

//   // Retrieve the required fields for the provided currency
//   const requiredFields = getCurrencyValidations(data.currency);
//   if (requiredFields) {
//     for (const field of requiredFields) {
//       // If the field is missing or falsy, add a custom issue.
//       if (!data[field]) {
//         const error_msg_key = `validation.${convertCamelCaseToSnakeCase(field)}.required`;
//         ctx.addIssue({
//           code: z.ZodIssueCode.custom,
//           message: i18n(error_msg_key),
//           path: [field]
//         });
//       }
//     }
//   }
//   return true;
// });
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const createVendorSchema = createVendorFormSchema(mockI18n);

export type CreateVendorFormValue = z.infer<typeof createVendorSchema>;
