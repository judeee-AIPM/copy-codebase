import { z } from 'zod';

export const switchExchangeCurrencySchema = z.object({
  sourceCurrency: z.string({ message: 'Source currency is a required value' }),
  destinationCurrency: z.string({
    message: 'Destination currency is a required value'
  })
});

export type SwitchExchangeCurrencyValue = z.infer<
  typeof switchExchangeCurrencySchema
>;
