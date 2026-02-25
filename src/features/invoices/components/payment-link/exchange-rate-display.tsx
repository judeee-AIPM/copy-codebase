interface ExchangeRateDisplayProps {
  exchangeRate: any;
  invoiceCurrency: string;
  paymentCurrency: string;
  displayAmount: number;
}

export const ExchangeRateDisplay = ({
  exchangeRate,
  invoiceCurrency,
  paymentCurrency,
  displayAmount
}: ExchangeRateDisplayProps) => {
  if (!exchangeRate || paymentCurrency === invoiceCurrency) {
    return null;
  }

  return (
    <div className='bg-brand-primary/5 rounded-lg border border-divider-secondary p-4 sm:p-6'>
      {exchangeRate.data?.rate && exchangeRate.data.rate > 0 ? (
        <div className='space-y-3 sm:space-y-4'>
          <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
            <div>
              <p className='text-xs text-grey-700 sm:text-sm'>Exchange Rate</p>
              <div className='mt-1 flex items-center gap-2'>
                <p className='text-sm font-semibold text-foreground sm:text-base'>
                  1 {invoiceCurrency} = {exchangeRate.data.rate}{' '}
                  {paymentCurrency}
                </p>
              </div>
            </div>
          </div>
          <div className='border-t border-divider-secondary pt-3 sm:pt-4'>
            <p className='text-xs text-grey-700 sm:text-sm'>You will send</p>
            <div className='mt-1 flex flex-wrap items-center gap-2'>
              <p className='text-xl font-bold text-foreground sm:text-2xl'>
                {displayAmount.toFixed(2)}
              </p>
              <p className='text-xs font-semibold text-foreground sm:text-sm'>
                {paymentCurrency}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className='py-4 text-center'>
          <p className='text-sm font-semibold text-error-primary sm:text-base'>
            {exchangeRate.data?.message ||
              'Exchange rate not available for this currency pair'}
          </p>
          <p className='mt-2 text-xs text-grey-700 sm:text-sm'>
            Please select a different currency
          </p>
        </div>
      )}
    </div>
  );
};
