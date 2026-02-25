import { Button } from '@/components/ui/button';
import { CustomerInvoiceItem } from '@/features/customers/types';
import { useTranslations } from '@/i18n';

import CustomerInvoicesTable from './table';

// interface CustomerInvoicesProps {
//   invoices: CustomerInvoice;
// }

export default function CustomerInvoices({
  invoices
}: {
  invoices: CustomerInvoiceItem[];
}) {
  const t = useTranslations('customers.customer_details.invoices');
  return (
    <div className='h-full'>
      {invoices && invoices.length ? (
        <div>
          <CustomerInvoicesTable data={invoices} />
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
