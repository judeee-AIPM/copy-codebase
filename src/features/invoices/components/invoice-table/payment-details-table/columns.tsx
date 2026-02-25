import { ColumnDef } from '@tanstack/react-table';

// import { TFunction } from '@/i18n/types';
import { formatISODate } from '@/lib/utils';

export type ItemPaymentDataType = {
  id?: string;
  amount: string;
  description: string;
  created_at: string;
};

export const PaymentDetailsColumnsDef =
  () // i18n: TFunction<'invoices.invoice_detail.items_table'>
  : ColumnDef<ItemPaymentDataType>[] => [
    {
      accessorKey: 'amount',
      header: 'Amount',
      cell: ({ row }) => {
        return <p className=''>{row.original.amount}</p>;
      }
    },
    {
      accessorKey: 'description',
      header: 'Description',
      cell: ({ row }) => {
        return <p className=''>{row.original.description}</p>;
      }
    },
    {
      accessorKey: 'date',
      header: 'Date',
      cell: ({ row }) => <p>{formatISODate(row.original.created_at)}</p>
    }
  ];
