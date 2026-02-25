const html2canvas = (await import('html2canvas')).default;
const jsPDF = (await import('jspdf')).default;
import { Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';

import Clipboard from '@/assets/icons/clipboard.svg';
import Receipt from '@/components/receipt';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';
import { formatCurrencyWithoutSymbol } from '@/lib/currency';
import { capitalize, shortenUUID } from '@/lib/utils';
import { StepProps } from '@/types';
import { Currencies } from '@/types/currency';

import { CurrencyFlags } from '../../../utils/currency-flags';

// import { PaymentTypes } from '../../../types/enums';

export default function PayoutSuccess({
  goTo,
  initialData,
  resetState
}: StepProps) {
  const { vendorDetails, amount, paymentMethod, transaction } = initialData;
  const { vendor } = vendorDetails;
  const { sourceAmount, destinationAmount } = amount;
  const { currency } = paymentMethod;
  const vendorName =
    capitalize(vendor?.first_name) + ' ' + capitalize(vendor.last_name);

  const router = useRouter();
  const t = useTranslations('payments.send-money.steps.success');

  const FlagIcon = CurrencyFlags[currency];

  const handleDownloadReceipt = async () => {
    try {
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.width = '700px';
      document.body.appendChild(tempContainer);
      const root = createRoot(tempContainer);
      root.render(<Receipt transaction={transaction} />);

      await new Promise((resolve) => setTimeout(resolve, 1000));

      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true
      });
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

      pdf.save(`transaction_receipt_${shortenUUID(transaction?.id)}.pdf`);

      root.unmount();
      document.body.removeChild(tempContainer);
      toast.success(t('toast.receipt_download_success'));
    } catch (err) {
      console.error('Error generating PDF:', err);
      toast.error('Failed to download payment receipt. Please try again.');
    }
  };

  const timelineSteps = [
    {
      title: 'Verified by Brydge.',
      time: 'Today, 10:45am',
      status: 'completed'
    },
    {
      title: "Leaving for the vendor's bank.",
      time: 'est Today',
      status: 'current'
    },
    {
      title: "Received by the vendor's bank.",
      time: 'est Today',
      status: 'pending'
    },
    {
      title: 'Transaction complete',
      time: 'est Tomorrow',
      status: 'pending'
    }
  ];
  const TimelineStep = ({
    step,
    isLast
  }: {
    step: any;
    index: number;
    isLast: boolean;
  }) => (
    <div className='relative flex items-start gap-3'>
      <div className='relative flex flex-col items-center'>
        <div />
        {!isLast && (
          <div
            className={`mt-1 h-8 w-0.5 ${
              step.status === 'completed'
                ? 'border-l-2 border-solid border-brand-primary'
                : step.status === 'current'
                  ? 'border-l-2 border-dashed border-brand-primary'
                  : 'border-grey-300 border-l-2 border-solid'
            }`}
          />
        )}
      </div>
      <div className='flex-1 pb-6'>
        <p
          className={`text-sm font-medium ${
            step.status === 'pending' ? 'text-grey-400' : 'text-grey-800'
          }`}
        >
          {step.title}
        </p>
        <p
          className={`mt-0.5 text-xs ${
            step.status === 'pending' ? 'text-grey-300' : 'text-grey-500'
          }`}
        >
          {step.time}
        </p>
      </div>
    </div>
  );
  return (
    <div className='flex w-full flex-col gap-6'>
      <div className='max-md:text-center max-sm:flex-col-reverse'>
        <h1 className='text-2xl font-semibold tracking-tighter text-grey-800 lg:text-[28px]'>
          {t('title')}
        </h1>
        {transaction?.destination_currency !== transaction?.source_currency && (
          <p className='mt-0.5 text-sm font-light text-grey-600'>
            {t('description.arrival')} {t('description.cross_border')}
          </p>
        )}
      </div>
      <div className='flex items-center justify-between rounded-lg border border-divider-primary bg-white px-4 py-3 max-md:hidden'>
        <p className='text-xs font-light text-grey-500'>{t('reference')}</p>
        <div className='relative flex items-center gap-2'>
          <p className='text-xs font-light text-grey-600'>
            {transaction?.reference_id}
          </p>
          <Button
            onClick={() => {
              navigator.clipboard.writeText(transaction?.reference_id || '');
              toast.success(t('toast.reference_copy_success'));
            }}
            size='sm'
            variant='ghost'
          >
            <Clipboard className='text-brand-primary' />
          </Button>
        </div>
      </div>

      <div className='flex flex-col gap-4 rounded-lg border border-divider-primary bg-white p-5 max-md:hidden'>
        <p className='flex items-center gap-2 text-grey-800'>
          <span>{vendorName}</span>{' '}
          <span className='text-grey-600'> {t('will_get')}</span>
        </p>
        <div className='flex flex-col gap-2'>
          <div className='flex items-center gap-3'>
            {sourceAmount && (
              <h1 className='text-2xl font-semibold tracking-tighter text-grey-800 lg:text-[28px]'>
                {Number(sourceAmount).toLocaleString()}
              </h1>
            )}
            {transaction?.destination_currency !==
              transaction?.source_currency &&
              currency && (
                <div className='w-fit'>
                  <FlagIcon width={28} height={20} />
                </div>
              )}
            <p className='text-xs font-medium text-grey-800'>{currency}</p>
          </div>
          {transaction?.destination_currency !== transaction?.source_currency &&
          currency ? (
            <p className='text-xs font-light text-grey-700'>
              {formatCurrencyWithoutSymbol(
                Number(destinationAmount ?? '0.00'),
                Currencies.NGN
              )}
            </p>
          ) : null}
        </div>
      </div>

      <div className='mx-4 rounded-xl border border-divider-primary bg-surface-navigation p-4 pb-5 md:hidden'>
        <div className='flex flex-col gap-3 pb-4'>
          <p className='text-sm'>
            {vendorName} {t('will_get')}
          </p>
          {sourceAmount && (
            <h1 className='text-2xl font-semibold tracking-tighter text-grey-800 lg:text-[28px]'>
              {Number(sourceAmount).toLocaleString()}
              <p className='ml-2 inline-flex text-xs font-medium text-grey-800'>
                {currency}
              </p>
            </h1>
          )}
          {transaction?.destination_currency !== transaction?.source_currency &&
          currency ? (
            <p className='text-xs font-light text-grey-700'>
              {formatCurrencyWithoutSymbol(
                Number(destinationAmount ?? '0.00'),
                Currencies.NGN
              )}
            </p>
          ) : null}
        </div>
        <div className='border-t border-t-divider-primary pt-4'>
          <div className='flex items-center justify-between'>
            <p className='text-xs font-light text-grey-500'>{t('reference')}</p>
            <div className='relative flex items-center gap-2'>
              <p className='text-xs font-light text-grey-600'>
                {shortenUUID(transaction?.reference_id)}
              </p>
              <Button
                onClick={() => {
                  navigator.clipboard.writeText(
                    transaction?.reference_id || ''
                  );
                  toast.success(t('toast.reference_copy_success'));
                }}
                size='sm'
                variant='ghost'
              >
                <Clipboard className='text-brand-primary' />
              </Button>
            </div>
          </div>
        </div>
      </div>
      <div className='flex flex-col gap-4 rounded-lg border border-divider-primary bg-white p-5'>
        <div className='flex items-center gap-3'>
          <h3 className='text-sm font-medium text-grey-800'>
            {/* {t('payment_in_progress')} */}
            Payment in progress
          </h3>
          <span className='bg-grey-300 rounded-full p-2'></span>
          <span className='text-xs font-medium text-grey-500'>2/4</span>
        </div>

        <div className='flex flex-col'>
          {timelineSteps.map((step, index) => (
            <TimelineStep
              key={index}
              step={step}
              index={index}
              isLast={index === timelineSteps.length - 1}
            />
          ))}
        </div>
      </div>
      <div className='flex items-center justify-between rounded-lg border border-divider-primary bg-white px-4 py-2 max-md:mx-4'>
        <p className='text-xs font-light text-grey-700'>{t('receipt')}</p>

        <Button variant='ghost' size='sm' onClick={handleDownloadReceipt}>
          <Download className='text-brand-primary' width={16} height={16} />
          <p className='text-xs font-medium text-brand-primary'>
            {t('download')}
          </p>
        </Button>
      </div>
      {/* <div className="here"></div> */}
      <div className='z-10 flex w-full items-center justify-center gap-3 max-md:px-4 max-sm:flex-col-reverse'>
        <Button
          type='button'
          variant='outline'
          className='w-full'
          onClick={() => {
            resetState();
            goTo(0);
          }}
        >
          {t('button.another_payment')}
        </Button>
        <Button
          type='button'
          className='w-full'
          onClick={() => router.push(paths.dashboard.overview.root())}
        >
          {t('button.dashboard')}
        </Button>
      </div>
    </div>
  );
}
