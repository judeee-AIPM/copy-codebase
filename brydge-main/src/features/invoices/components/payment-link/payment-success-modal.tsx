import { Country } from 'country-state-city';
import { ArrowDown, ArrowRight } from 'lucide-react';

import { SuccessModalIcon } from '@/assets/svgs';
import { Button } from '@/components/ui/button';
import { koboToNaira } from '@/lib/utils';

interface PaymentSuccessModalProps {
  exchangeRate: any;
  paymentCurrency: string;
  invoiceData: any;
  paymentLink: any;
  onClose: () => void;
}

export const PaymentSuccessModal = ({
  exchangeRate,
  paymentCurrency,
  invoiceData,
  paymentLink,
  onClose
}: PaymentSuccessModalProps) => {
  return (
    <div className='flex w-full flex-col items-center gap-4 p-4 sm:gap-6 sm:p-6'>
      <div className='flex flex-col items-center justify-center gap-3 sm:gap-4'>
        <SuccessModalIcon />
        <p className='text-center text-xs font-normal text-black sm:text-sm'>
          Your payment was <br /> successful
        </p>
      </div>

      <div className='flex w-full flex-col gap-4 sm:gap-6'>
        <div className='flex w-full flex-col items-center justify-between gap-4 rounded-lg bg-surface-primary p-3 sm:flex-row sm:p-0'>
          <div className='w-full rounded-lg bg-surface-primary p-3 sm:w-auto sm:p-4'>
            <p className='text-center text-xs text-gray-700 sm:text-left sm:text-sm'>
              You sent
            </p>
            <div className='mt-1 flex items-center justify-center gap-2 sm:justify-start'>
              <p className='text-lg font-semibold text-gray-900 sm:text-xl'>
                {exchangeRate?.data?.display_amount?.toFixed(2)}{' '}
                {paymentCurrency || paymentLink?.data?.from_currency}
              </p>
              <span className='text-xl sm:text-2xl'>
                {
                  Country.getAllCountries().find(
                    (c) =>
                      c.currency ===
                      (paymentCurrency ||
                        paymentLink?.data?.from_currency ||
                        '')
                  )?.flag
                }
              </span>
            </div>
          </div>

          <div className='relative flex items-center justify-center'>
            <div className='absolute inset-y-0 hidden w-px bg-divider-primary sm:block' />
            <div className='relative z-10 rounded-full border border-divider-primary bg-white p-2'>
              <div className='hidden sm:block'>
                <ArrowRight size={16} />
              </div>
              <div className='sm:hidden'>
                <ArrowDown size={16} />
              </div>
            </div>
          </div>

          <div className='w-full rounded-lg bg-surface-primary p-3 sm:w-auto sm:p-4'>
            <p className='text-center text-xs text-gray-700 sm:text-left sm:text-sm'>
              Merchant will receive
            </p>
            <div className='mt-1 flex items-center justify-center gap-2 sm:justify-start'>
              <p className='text-lg font-semibold text-gray-900 sm:text-xl'>
                {koboToNaira(
                  invoiceData?.data?.total_amount || 0
                ).toLocaleString()}{' '}
                {invoiceData?.data?.currency}
              </p>
              <span className='text-xl sm:text-2xl'>
                {
                  Country.getAllCountries().find(
                    (c) => c.currency === (invoiceData?.data?.currency || '')
                  )?.flag
                }
              </span>
            </div>
          </div>
        </div>

        <Button className='w-full' onClick={onClose}>
          Continue
        </Button>
      </div>
    </div>
  );
};
