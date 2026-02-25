import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import { CustomerInvoiceItem } from '@/features/customers/types';
import { useFormatter } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { cn, koboToNaira } from '@/lib/utils';
import { Currencies } from '@/types/currency';

export const CustomerInvoiceColumnsDef = (
  i18n: TFunction<'customers.customer_details.invoices.table'>
): ColumnDef<CustomerInvoiceItem>[] => [
  {
    accessorKey: 'createdAt',
    header: i18n('columns.due_date'),
    cell: ({ row }) => {
      return (
        <p className='min-w-24'>
          {format(row.original.created_at, 'MMM dd, HH:mm')}
        </p>
      );
    }
  },
  {
    accessorKey: 'amount',
    header: i18n('columns.amount'),
    cell: Amount
  },
  // {
  //   accessorKey: 'balanceDue',
  //   header: i18n('columns.balance_due'),
  //   cell: Amount
  // },
  {
    accessorKey: 'status',
    header: i18n('columns.status'),
    cell: ({ row }) => {
      const status = row.original.status.toLowerCase();

      return (
        <p
          className={cn(
            status === 'paid'
              ? 'border-brand-outline bg-brand-bg text-brand-primary'
              : '',

            status === 'unpaid'
              ? 'border-error-outline bg-error-primary/15 text-error-primary'
              : '',

            status === 'overdue'
              ? 'border-warning-300 bg-warning-200/20 text-warning-600'
              : '',

            'inline-block w-auto min-w-0 rounded-md border px-1.5 py-0.5 text-xxs font-semibold uppercase'
          )}
        >
          {row.original.status}
        </p>
      );
    }
  }
];

const Amount = ({ row }) => {
  const format = useFormatter();
  return (
    <p className='font-medium text-grey-800'>
      {format.number(koboToNaira(row.original.total_amount), {
        currency: Currencies.NGN,
        currencyDisplay: 'narrowSymbol',
        style: 'currency'
      })}
    </p>
  );
};
