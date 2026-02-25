import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import { VendorTransaction } from '@/features/vendors/types';
import { useFormatter } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { Currencies } from '@/types/currency';

export const VendorPaymentColumnsDef = (
  i18n: TFunction<'vendors.vendor_details.payments.table'>
): ColumnDef<VendorTransaction>[] => [
  {
    accessorKey: 'createdAt',
    header: i18n('columns.date'),
    cell: ({ row }) => {
      return (
        <p className=''>{format(row.original.createdAt, 'MMM dd, HH:mm')}</p>
      );
    }
  },
  {
    accessorKey: 'paymentMethod',
    header: i18n('columns.payment_method'),
    cell: ({ row }) => <p>{row.original.paymentMethod}</p>
  },
  {
    accessorKey: 'paidFrom',
    header: i18n('columns.paid_from'),
    cell: ({ row }) => <p>{row.original.paidFrom}</p>
  },
  {
    accessorKey: 'amount',
    header: i18n('columns.amount'),
    cell: Amount
  }
];

const Amount = ({ row }) => {
  const format = useFormatter();
  return (
    <p className='font-medium text-grey-800'>
      {format.number(Number(row.original.amount), {
        currency: Currencies.NGN,
        currencyDisplay: 'narrowSymbol',
        style: 'currency'
      })}
    </p>
  );
};
