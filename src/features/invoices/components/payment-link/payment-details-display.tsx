import { Button } from '@/components/ui/button';

interface PaymentDetailsDisplayProps {
  paymentLink: any;
  exchangeRate: any;
  onConfirmPayment?: () => void;
  loading?: boolean;
  showConfirmButton?: boolean;
}

export const PaymentDetailsDisplay = ({
  paymentLink,
  exchangeRate,
  onConfirmPayment,
  loading = false,
  showConfirmButton = false
}: PaymentDetailsDisplayProps) => {
  if (!paymentLink) return null;

  return (
    <div className='space-y-3'>
      <div className='rounded-[10px] bg-surface-primary p-3 sm:p-4'>
        <p className='text-xs text-grey-600 sm:text-sm'>
          Make a transfer to this account
        </p>
        <div className='mt-2 space-y-1'>
          <p className='text-grey-900 text-sm font-semibold sm:text-base'>
            {paymentLink?.data?.seller_credit_payment_details?.accountName}
          </p>
          <p className='text-xs text-grey-700 sm:text-sm'>
            Account:{' '}
            {paymentLink?.data?.seller_credit_payment_details?.accountNumber}
          </p>
          <p className='text-xs text-grey-700 sm:text-sm'>
            {paymentLink?.data?.seller_credit_payment_details.paymentMethod ===
            'MOBILE_MONEY'
              ? 'Network'
              : 'Bank'}
            : {paymentLink?.data?.seller_credit_payment_details?.providerName}
          </p>
          {paymentLink?.data?.seller_credit_payment_details?.network && (
            <p className='text-xs text-grey-700 sm:text-sm'>
              Network:{' '}
              {paymentLink?.data?.seller_credit_payment_details?.network}
            </p>
          )}
        </div>
      </div>

      <div className='border-t pt-3'>
        <p className='text-xs text-grey-600 sm:text-sm'>Reference Code</p>
        <p className='mt-1 break-all text-xl font-bold text-brand-primary sm:text-2xl'>
          {paymentLink?.data?.payment_reference_code}
        </p>
        <p className='mt-1 text-xs text-grey-500'>
          Please include this reference code in your transfer
        </p>
      </div>

      <div className='border-t pt-3'>
        <p className='text-xs text-grey-600 sm:text-sm'>Amount to Pay</p>
        <p className='text-grey-900 mt-1 text-lg font-bold sm:text-xl'>
          {exchangeRate?.data?.display_amount.toFixed(2)}{' '}
          {paymentLink?.data?.from_currency}
        </p>
      </div>

      {showConfirmButton && onConfirmPayment && (
        <div className='pt-3'>
          <Button
            onClick={onConfirmPayment}
            className='w-full text-sm sm:text-base'
            loading={loading}
          >
            I&rsquo;ve approved the payment
          </Button>
        </div>
      )}
    </div>
  );
};
