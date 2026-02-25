/* eslint-disable @typescript-eslint/no-unused-vars */
import { z } from 'zod';

import { TFunction, mockI18n } from '@/i18n/types';

export const createNewWalletFormSchema = (
  i18n: TFunction<'wallets.new_wallet'>
) =>
  z.object({
    currency_id: z
      .string({ message: i18n('validation.account.required') })
      .min(2, { message: i18n('validation.account.min') })
  });

const createNewWalletSchema = createNewWalletFormSchema(mockI18n);

export type CreateNewWalletFormValue = z.infer<typeof createNewWalletSchema>;
