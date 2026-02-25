/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from 'zod';

import { mockI18n, TFunction } from '@/i18n/types';
import { Currencies } from '@/types/currency';

export const vendorDetailsFormSchema = (
  i18n: TFunction<'payments.send-money.steps.vendor'>
) =>
  z.object({
    // paymentType: z.string({ required_error: i18n('validation.payment_type') }),
    vendor: z.string({ required_error: 'Vendor is required' })
  });

// vendor address schema
const addressSchema = z.object({
  street: z.string(),
  houseNumber: z.string(),
  country: z.string(),
  city: z.string(),
  state: z.string(),
  zipCode: z.string()
});

const vendorSchema = (i18n: TFunction<'payments.send-money.steps.vendor'>) =>
  z.object({
    first_name: z.string().optional(),
    last_name: z.string().optional(),
    email: z.string().optional(),
    business_name: z.string().optional(),
    address: addressSchema.optional()
  });
export const newVendorFormSchema = (
  i18n: TFunction<'payments.send-money.steps.vendor'>
) =>
  z.object({
    // paymentType: z.enum(['local', 'cross-border']),
    vendor: vendorSchema(i18n)
  });
// .superRefine((data, ctx) => {
//   // Validate address for cross-border payments
//   if (data.paymentType === 'cross-border' && !data.vendor.address) {
//     ctx.addIssue({
//       code: z.ZodIssueCode.custom,
//       message: 'Address is required for cross-border payments',
//       path: ['vendor.address']
//     });
//   }
// });

export const paymentMethodSchema = z.object({
  bankName: z.string().optional(),
  accountNumber: z.string().optional(),

  // bank code starts as optional
  bankCode: z.string().optional(),

  currency: z.string().default(Currencies.NGN).optional(),
  accountType: z.string().optional(),
  accountHolderName: z.string().optional(),
  paymentMethod: z.string().optional(),
  sortCode: z.string().optional(),
  swiftCode: z.string().optional(),
  bicCode: z.string().optional(),
  bankAddress: z.string().optional(),
  ifscCode: z.string().optional(),
  routingNumber: z.string().optional(),
  mobileMoneyCode: z.string().optional()
});
// .refine(
// (data) => {
//   // If currency is NGN, bank code must be present
//   if (data.currency === Currencies.NGN) {
//     return !!data.bankCode;
//   }
//   return true;
// },
// {
//   message: 'Bank code is required for NGN transactions',
//   path: ['bankCode']
// }
// );

export const amountFormSchema = z.object({
  sourceAmount: z.number(),
  destinationAmount: z.number().nullable(),
  // fee: z.number().nullable(),
  // rate: z.number().nullable(),
  totalAmount: z.number().nullable(),
  quote: z.object({}).passthrough(),
  wallet: z.object({}).passthrough()
});

export const additionalInformationFormSchema = z.object({
  description: z
    .string()
    .min(2, 'Description must be at least 3 characters')
    .max(140, 'Description must be at most 140 characters'),
  transactionDocuments: z
    .object({
      file: z.instanceof(File).optional(),
      url: z.string().url().optional()
    })
    .refine(
      (data) => data.file instanceof File || typeof data.url === 'string',
      {
        message: 'Provide either a file or a URL',
        path: ['file']
      }
    )
    .optional()
});

const vendorDetailsSchema = vendorDetailsFormSchema(mockI18n);
export type VendorDetailsFormValue = z.infer<typeof vendorDetailsSchema>;

const newVendorSchema = newVendorFormSchema(mockI18n);
export type NewVendorFormValue = z.infer<typeof newVendorSchema>;

export type PaymentMethodFormValue = z.infer<typeof paymentMethodSchema>;
export type AmountFormValue = z.infer<typeof amountFormSchema>;
export type AdditionalInformationFormValue = z.infer<
  typeof additionalInformationFormSchema
>;
