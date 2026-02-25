interface PaymentConfirmationBannerProps {
  show: boolean;
}

export const PaymentConfirmationBanner = ({
  show
}: PaymentConfirmationBannerProps) => {
  if (!show) return null;

  return (
    <div className='rounded-lg border border-green-500 bg-green-50 p-4 text-center sm:p-6'>
      <div className='mb-2 text-3xl sm:text-4xl'>✓</div>
      <p className='text-base font-semibold text-green-800 sm:text-lg'>
        Payment confirmation submitted successfully!
      </p>
      <p className='mt-2 text-xs text-green-700 sm:text-sm'>
        Please check back after 5 minutes to confirm payment status.
      </p>
    </div>
  );
};
