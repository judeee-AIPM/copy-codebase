import { Button } from '@/components/ui/button';
// import { VendorTransaction } from '@/features/vendors/types';
import { useTranslations } from '@/i18n';
import { formatCurrencyWithSymbol } from '@/lib/currency';
import { Currencies } from '@/types/currency';

import VendorPaymentsTable from './table';

// interface VendorPaymentsProps {
//   payments: VendorTransaction[];
// }

export default function VendorPayments({ payments }) {
  const t = useTranslations('vendors.vendor_details.payments');

  const totalAmountPaid = payments?.length
    ? payments
        .map((txn) => Number(txn.amount))
        .reduce((prev, curr) => prev + curr, 0)
    : 0;
  return (
    <div className='h-full'>
      {payments && payments.length ? (
        <div className='rounded-lgp-3 mb-4 space-y-4'>
          <div className='col-span-2 grid grid-cols-2 rounded-lg border border-divider-primary bg-white p-3'>
            <div>
              <p className='text-xs text-grey-600'>
                {t('header.total_payments')}
              </p>
              <p className='text-sm font-medium text-grey-800'>
                {payments.length}
              </p>
            </div>
            <div>
              <p className='text-xs text-grey-600'>
                {t('header.total_amount_paid')}
              </p>
              <p className='text-sm font-medium text-grey-800'>
                {formatCurrencyWithSymbol(totalAmountPaid, Currencies.NGN)}
              </p>
            </div>
          </div>
          <div>
            <VendorPaymentsTable data={payments} />
          </div>
        </div>
      ) : (
        <div className='flex h-full flex-col items-center justify-center gap-2'>
          <p className='text-grey-600'>{t('table.empty.title')}</p>
          <Button variant='outline' className='px-3 py-2'>
            {t('table.empty.button')}
          </Button>
        </div>
      )}
    </div>
  );
}
