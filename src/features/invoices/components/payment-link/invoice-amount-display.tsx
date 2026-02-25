import { Country } from 'country-state-city';

interface InvoiceAmountDisplayProps {
  amount: number;
  currency: string;
}

export const InvoiceAmountDisplay = ({
  amount,
  currency
}: InvoiceAmountDisplayProps) => {
  const invoiceCountry = Country.getAllCountries().find(
    (c) => c.currency === currency
  );

  return (
    <div className='flex w-full flex-col items-start gap-2 rounded-lg bg-surface-primary p-4 sm:p-6 md:p-8'>
      <p className='text-xs text-grey-700 sm:text-sm'>Invoice Amount</p>
      <div className='flex flex-wrap items-center gap-2'>
        <p className='text-lg font-semibold text-foreground sm:text-xl'>
          {amount.toLocaleString()}
        </p>
        {invoiceCountry && (
          <span className='text-xl sm:text-2xl'>{invoiceCountry.flag}</span>
        )}
        <p className='text-xs font-semibold text-grey-700 sm:text-sm'>
          {currency}
        </p>
      </div>
    </div>
  );
};
