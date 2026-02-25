import { ColumnDef } from '@tanstack/react-table';
import React from 'react';

import { TFunction } from '@/i18n/types';
import { formatCurrencyWithSymbol } from '@/lib/currency';
import { koboToNaira } from '@/lib/utils';
import { Currencies } from '@/types/currency';

import { InvoiceStatus } from './status';

export type OutstandingInvoiceDataType = {
  overdue_category: string;
  total_due: number;
};

export const OutstandingInvoiceColumnsDef = (
  i18n: TFunction<'overview.outstanding_invoices'>
): ColumnDef<OutstandingInvoiceDataType>[] => [
  {
    accessorKey: 'period',
    header: i18n('table_column.period').toUpperCase(),
    cell: ({ row }) => {
      return (
        <div className='flex items-center gap-2'>
          <InvoiceStatus info={row.original.overdue_category} />
          <p className='font-figtree text-xs text-grey-800'>
            {row.original.overdue_category}
          </p>
        </div>
      );
    }
  },
  {
    accessorKey: 'amount',
    header: i18n('table_column.amount').toUpperCase(),

    cell: ({ row }) => (
      <div className='flex items-center gap-2 py-1'>
        <p className='font-figtree text-grey-800'>
          {formatCurrencyWithSymbol(
            koboToNaira(row.original.total_due),
            Currencies.NGN
          )}
        </p>
      </div>
    )
  }
];
