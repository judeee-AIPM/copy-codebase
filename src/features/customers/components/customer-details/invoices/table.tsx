import { useMemo } from 'react';

import { DataTable } from '@/components/data-table';
import { CustomerInvoiceItem } from '@/features/customers/types';
import { useTranslations } from '@/i18n';

import { CustomerInvoiceColumnsDef } from './columns';

export default function CustomerInvoicesTable({
  data
}: {
  data: CustomerInvoiceItem[];
}) {
  const t = useTranslations('customers.customer_details.invoices.table');
  const columns = useMemo(() => CustomerInvoiceColumnsDef(t), [t]);

  return (
    <div>
      <div className='rounded-xl border border-[#F5F5F5] bg-white p-2 shadow-sm'>
        <DataTable<CustomerInvoiceItem, unknown>
          hasError={false}
          isLoading={false}
          data={data}
          columns={columns}
        />
      </div>
    </div>
  );
}
