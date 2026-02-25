/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from 'zod';

import { TFunction, mockI18n } from '@/i18n/types';

export const exportStatementFormSchema = (i18n: TFunction<'payments.export'>) =>
  z
    .object({
      date: z.object({
        from: z.date({ coerce: true }).refine((d) => d <= new Date(), {
          message: i18n('validation.date.from.required')
        }),
        to: z.date({ coerce: true }).refine((d) => d <= new Date(), {
          message: i18n('validation.date.to.required')
        })
      }),

      pdf: z.boolean().optional(),
      csv: z.boolean().optional()
    })
    .refine((data) => data.pdf || data.csv, {
      path: ['download'],
      message: i18n('validation.download.required')
    })
    .refine((data) => new Date(data.date.to) >= new Date(data.date.from), {
      path: ['date', 'to'],
      message: i18n('validation.date.to.after')
    });

const exportStatementSchema = exportStatementFormSchema(mockI18n);

export type ExportStatementFormValue = z.infer<typeof exportStatementSchema>;
