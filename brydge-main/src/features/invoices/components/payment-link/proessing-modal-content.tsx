import { PaymentLinkIcon } from '@/assets/svgs';

interface ProcessingModalContentProps {
  processingState: 'loading' | 'success';
}

export const ProcessingModalContent = ({
  processingState
}: ProcessingModalContentProps) => {
  if (processingState !== 'loading') return null;

  return (
    <div className='flex flex-col items-center justify-center gap-3 px-4 py-4 text-center sm:gap-4 sm:py-6'>
      <PaymentLinkIcon />
      <p className='text-xs text-gray-600 sm:text-sm'>
        Confirming your payment
      </p>
      <div className='mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-brand-primary sm:h-10 sm:w-10' />
    </div>
  );
};
