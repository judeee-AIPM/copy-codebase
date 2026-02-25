/* eslint-disable @typescript-eslint/no-unused-vars */
import { isValidPhoneNumber } from 'libphonenumber-js';
import { z } from 'zod';

import { CountriesPhone } from '@/constants/countries-phone';
import { TFunction, mockI18n } from '@/i18n/types';

// export const businessTypeFormSchema = (
//   i18n: TFunction<'auth.signup.steps.business_type'>
// ) =>
//   z.object({
//     industry: z.string({ message: i18n('validation.industry.required') }),
//     businessType: z.string({ message: i18n('validation.type.required') })
//   });

// const businessTypeSchema = businessTypeFormSchema(mockI18n);
// export type BusinessTypeFormValue = z.infer<typeof businessTypeSchema>;

export const businessAddressFormSchema = (
  i18n: TFunction<'settings.business_verification.business_address'>
) =>
  z.object({
    country: z
      .string({ message: i18n('validation.country.required') })
      .min(2, { message: i18n('validation.country.min') }),
    address_line1: z
      .string({ message: i18n('validation.address_line1.required') })
      .min(2, { message: i18n('validation.address_line1.min') }),
    address_line2: z
      .string()
      .min(2, { message: i18n('validation.address_line2.min') })
      .optional()
      .or(z.literal('')),
    city: z
      .string({ message: i18n('validation.city.required') })
      .min(2, { message: i18n('validation.city.min') }),
    state: z
      .string({ message: i18n('validation.state.required') })
      .min(2, { message: i18n('validation.state.min') }),
    postal_code: z
      .string({ message: i18n('validation.postal_code.required') })
      .min(2, { message: i18n('validation.postal_code.min') })
  });

const businessAddressSchema = businessAddressFormSchema(mockI18n);
export type BusinessAddressFormValue = z.infer<typeof businessAddressSchema>;

export const businessDetailsFormSchema = (
  i18n: TFunction<'settings.business_verification.business_details'>
) =>
  z
    .object({
      name: z
        .string({ message: i18n('validation.business_name.required') })
        .min(2, { message: i18n('validation.business_name.min') }),

      registration_number: z
        .string({ message: i18n('validation.reg_number.required') })
        .min(2, { message: i18n('validation.reg_number.min') }),
      tax_identification_number: z
        .string({ message: i18n('validation.tin.required') })
        .min(2, { message: i18n('validation.tin.min') }),
      cac_certificate: z
        .object({
          file: z.any().optional(),
          url: z.string().optional()
        })
        .refine(
          (data) => {
            if (!data.file && !data.url) return true;
            return data.file instanceof File || !!data.url;
          },
          {
            message: i18n('validation.certificate.required'),
            path: ['file']
          }
        )
        .optional(),

      memorandum_of_understanding: z
        .object({
          file: z.any().optional(),
          url: z.string().optional()
        })
        .refine(
          (data) => {
            if (!data.file && !data.url) return true;
            return data.file instanceof File || !!data.url;
          },
          {
            message: i18n('validation.mou.required'),
            path: ['file']
          }
        )
        .optional(),

      status_report: z
        .object({
          file: z.any().optional(),
          url: z.string().optional()
        })
        .refine(
          (data) => {
            if (!data.file && !data.url) return true;
            return data.file instanceof File || !!data.url;
          },
          {
            message: i18n('validation.status_report.required'),
            path: ['file']
          }
        )
        .optional(),

      utility_bill: z
        .object({
          file: z.any().optional(),
          url: z.string().optional()
        })
        .refine(
          (data) => {
            if (!data.file && !data.url) return true;
            return data.file instanceof File || !!data.url;
          },
          {
            message: i18n('validation.utility.required'),
            path: ['file']
          }
        )
        .optional()
    })
    .refine(
      (data) => {
        let provided = 0;
        if (data.cac_certificate?.file || data.cac_certificate?.url) provided++;
        if (
          data.memorandum_of_understanding?.file ||
          data.memorandum_of_understanding?.url
        )
          provided++;
        if (data.status_report?.file || data.status_report?.url) provided++;
        if (data.utility_bill?.file || data.utility_bill?.url) provided++;

        return provided >= 2;
      },
      {
        // message: i18n('validation.at_least_two_required'),
        // path: ['root'], // or put a general error
      }
    );

const businessDetailsSchema = businessDetailsFormSchema(mockI18n);
export type BusinessDetailsFormValue = z.infer<typeof businessDetailsSchema>;

export const ownershipDetailsFormSchema = (
  i18n: TFunction<'settings.business_verification.ownership_details.details_exist'>
) =>
  z.object({
    first_name: z
      .string({ message: i18n('validation.first_name.required') })
      .min(2, { message: i18n('validation.first_name.min') }),
    last_name: z
      .string({ message: i18n('validation.last_name.required') })
      .min(2, { message: i18n('validation.last_name.min') }),
    email: z.string({ message: i18n('validation.email.required') }).email({
      message: i18n('validation.email.invalid')
    }),
    phone_number: z
      .string({ message: i18n('validation.mobile_number.required') })
      .refine(isValidPhoneNumber, {
        message: i18n('validation.mobile_number.invalid')
      })
      .refine(
        (phone) =>
          CountriesPhone.some((country) => phone.startsWith(country.dialCode)),
        { message: i18n('validation.mobile_number.not_supported') }
      ),
    country_iso: z
      .string({ message: i18n('validation.country.required') })
      .min(2, { message: i18n('validation.country.min') }),
    dob: z
      .date({ required_error: i18n('validation.dob.required') })
      .max(new Date(), { message: i18n('validation.dob.inFuture') }),
    gender: z
      .string({ message: i18n('validation.gender.required') })
      .min(2, { message: i18n('validation.gender.min') }),
    id_document: z
      .string({ message: i18n('validation.id.required') })
      .min(2, { message: i18n('validation.id.min') }),
    front_of_id: z
      .object({
        file: z.any().optional(),
        url: z.string().optional()
      })
      .refine(
        (data) => data.file instanceof File || data.url,
        (data) => ({
          message: i18n('validation.id_front.required'),
          path: data.file ? ['url'] : ['file']
        })
      ),
    back_of_id: z
      .object({
        file: z.any().optional(),
        url: z.string().optional()
      })
      .refine(
        (data) => data.file instanceof File || data.url,
        (data) => ({
          message: i18n('validation.id_back.required'),
          path: data.file ? ['url'] : ['file']
        })
      )
      .nullable()
      .optional(),
    id_number: z
      .string({ message: i18n('validation.id_number.required') })
      .min(2, { message: i18n('validation.id_number.min') }),
    bvn: z
      .string({ message: i18n('validation.bvn.required') })
      .min(2, { message: i18n('validation.bvn.min') })
  });

const ownershipDetailsSchema = ownershipDetailsFormSchema(mockI18n);
export type OwnershipDetailsFormValue = z.infer<typeof ownershipDetailsSchema>;
