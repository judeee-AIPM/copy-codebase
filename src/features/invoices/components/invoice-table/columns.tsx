import { ColumnDef } from '@tanstack/react-table';

import { useFormatter } from '@/i18n';
import { formatISODate, koboToNaira } from '@/lib/utils';
import { Currencies } from '@/types/currency';

export type InvoiceDataType = {
  id: string;
  created_at: string;
  status: 'paid' | 'unpaid' | 'overdue' | 'draft';
  due_date: string;
  total_amount: number;
  currency: string;
  customer: {
    id: string;
    email: string;
    name: string;
    mobile_number: string;
  };
};

export const useInvoiceColumns = (): ColumnDef<InvoiceDataType>[] => {
  const format = useFormatter();

  return [
    {
      accessorKey: 'created_at',
      header: 'Date',
      cell: ({ row }) => (
        <p className='text-grey-700'>
          {formatISODate(row.original.created_at)}
        </p>
      )
    },
    {
      accessorKey: 'id',
      header: 'Invoice Number',
      cell: ({ row }) => (
        <p className='font-medium text-grey-700'>
          {row.original.id.substring(0, 7).toUpperCase()}
        </p>
      )
    },
    {
      accessorKey: 'customer',
      header: 'Customer Name',
      cell: ({ row }) => {
        const name = row.original.customer.name;
        const firstLetter = name.charAt(0).toUpperCase();
        return (
          <div className='flex items-center gap-2'>
            <span className='flex h-10 w-10 items-center justify-center rounded-full bg-[#37727F] text-[10px] font-semibold text-white'>
              {firstLetter}
            </span>
            <p className='text-grey-700'>{name}</p>
          </div>
        );
      }
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ row }) => {
        const invoice = row.original;

        const isOverdue =
          invoice.status !== 'paid' && new Date(invoice.due_date) < new Date();

        const label = isOverdue
          ? 'OVERDUE'
          : String(invoice.status || '').toUpperCase();

        const cls = isOverdue
          ? 'bg-error-surface text-error-primary'
          : invoice.status === 'paid'
            ? 'bg-green-100 text-green-700'
            : invoice.status === 'draft'
              ? 'bg-grey-100 text-grey-700'
              : 'bg-grey-100 text-grey-700';

        return (
          <span
            className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${cls}`}
          >
            {label}
          </span>
        );
      }
    },
    {
      accessorKey: 'due_date',
      header: 'Due Date',
      cell: ({ row }) => (
        <p className='text-grey-700'>{formatISODate(row.original.due_date)}</p>
      )
    },
    {
      accessorKey: 'total_amount',
      header: 'Balance Due',
      cell: ({ row }) => (
        <p className='font-medium text-grey-800'>
          {format.number(koboToNaira(row.original.total_amount), {
            currency: (row.original.currency as Currencies) || Currencies.NGN,
            currencyDisplay: 'narrowSymbol',
            style: 'currency'
          })}
        </p>
      )
    }
  ];
};
