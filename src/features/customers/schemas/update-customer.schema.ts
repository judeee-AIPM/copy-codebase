import { isValidPhoneNumber } from 'libphonenumber-js';
import { z } from 'zod';

import { CountriesPhone } from '@/constants/countries-phone';
import { mockI18n, TFunction } from '@/i18n/types';

export const updateCustomerFormSchema = (
  i18n: TFunction<'customers.add_customer.form'>
) =>
  z.object({
    id: z.string().uuid({ message: 'Invalid ID format' }),
    name: z.string({
      required_error: i18n('validation.name.required')
    }),
    email: z
      .string({
        required_error: i18n('validation.email.required')
      })
      .email(),
    mobile_number: z
      .string()
      .refine(isValidPhoneNumber, {
        message: i18n('validation.mobile.invalid')
      })
      .refine(
        (phone) =>
          CountriesPhone.some((country) => phone.startsWith(country.dialCode)),
        { message: i18n('validation.mobile.not_supported') }
      )
      .optional()
      .default(''),
    billing_address: z.object({
      id: z
        .string({ required_error: i18n('validation.business.required') })
        .uuid({ message: i18n('validation.business.invalid') }),
      address_line1: z.string({
        required_error: i18n(
          'validation.billing_address.address_line1.required'
        )
      }),
      address_line2: z.string().optional(),
      city: z.string({
        required_error: i18n('validation.billing_address.city.required')
      }),
      state: z.string({
        required_error: i18n('validation.billing_address.state.required')
      }),
      postal_code: z.string({
        required_error: i18n('validation.billing_address.postal_code.required')
      }),
      country: z.string({
        required_error: i18n('validation.billing_address.country.required')
      }),
      address_type: z.string({
        required_error: i18n(
          'validation.shipping_address.address_type.required'
        ),
        invalid_type_error: i18n(
          'validation.shipping_address.address_type.invalid'
        )
      })
    }),
    shipping_address: z
      .object({
        id: z
          .string({ required_error: i18n('validation.business.required') })
          .uuid({ message: i18n('validation.business.invalid') }),
        address_line1: z.string({
          required_error: i18n(
            'validation.shipping_address.address_line1.required'
          )
        }),
        address_line2: z.string().optional(),
        city: z.string({
          required_error: i18n('validation.shipping_address.city.required')
        }),
        state: z.string({
          required_error: i18n('validation.shipping_address.state.required')
        }),
        postal_code: z.string({
          required_error: i18n(
            'validation.shipping_address.postal_code.required'
          )
        }),
        country: z.string({
          required_error: i18n('validation.shipping_address.country.required')
        }),
        address_type: z.string({
          required_error: i18n(
            'validation.shipping_address.address_type.required'
          ),
          invalid_type_error: i18n(
            'validation.shipping_address.address_type.invalid'
          )
        })
      })
      .optional()
      .nullable()
  });

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const updateCustomerSchema = updateCustomerFormSchema(mockI18n);

export type UpdateCustomerFormValue = z.infer<typeof updateCustomerSchema>;
