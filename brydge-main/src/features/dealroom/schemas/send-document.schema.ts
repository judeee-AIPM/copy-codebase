/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from 'zod';

import { mockI18n, TFunction } from '@/i18n/types';

export const sendDocumentFormSchema = (
  i18n: TFunction<'buy_dealroom.response_details.documents.send_document_modal'>
) =>
  z.object({
    name: z
      .string({ required_error: i18n('validation.name.required') })
      .min(2, {
        message: i18n('validation.name.min')
      }),
    document: z
      .object({
        file: z.any().optional(),
        url: z.string().optional()
      })
      .refine(
        (data) => data.file instanceof File || data.url,
        (data) => ({
          message: i18n('validation.document_file.required'),
          path: data.file ? ['url'] : ['file']
        })
      )
  });

const sendDocumentSchema = sendDocumentFormSchema(mockI18n);
export type SendDocumentFormValue = z.infer<typeof sendDocumentSchema>;
