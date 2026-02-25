import { useMemo } from 'react';

import { DataTable } from '@/components/data-table';
import { VendorTransaction } from '@/features/vendors/types';
import { useTranslations } from '@/i18n';

import { VendorPaymentColumnsDef } from './columns';

export default function VendorPaymentsTable({
  data
}: {
  data: VendorTransaction[];
}) {
  const t = useTranslations('vendors.vendor_details.payments.table');
  const columns = useMemo(() => VendorPaymentColumnsDef(t), [t]);

  return (
    <div>
      <div className='rounded-xl border border-[#F5F5F5] bg-white p-2 shadow-sm'>
        <DataTable<VendorTransaction, unknown>
          hasError={false}
          isLoading={false}
          data={data}
          columns={columns}
        />
      </div>
    </div>
  );
}
