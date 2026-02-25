import { ColumnDef } from '@tanstack/react-table';
import React from 'react';

import { TFunction } from '@/i18n/types';
import { formatCurrencyWithSymbol } from '@/lib/currency';
import { koboToNaira } from '@/lib/utils';
import { Currencies } from '@/types/currency';

export type TopCustomersDataType = {
  customer_name: string;
  total_amount_paid: number;
};

export const TopCustomersColumnsDef = (
  i18n: TFunction<'overview.top_customers_by_spend'>
): ColumnDef<TopCustomersDataType>[] => [
  {
    accessorKey: 'customerName',
    header: i18n('table_column.customer').toUpperCase(),
    cell: ({ row }) => (
      <p className='font-figtree text-xs text-grey-800'>
        {row.original.customer_name}
      </p>
    )
  },
  {
    accessorKey: 'amount',
    header: i18n('table_column.total_spend').toUpperCase(),
    cell: ({ row }) => (
      <p className='font-figtree text-grey-800'>
        {formatCurrencyWithSymbol(
          koboToNaira(row.original.total_amount_paid),
          Currencies.NGN
        )}
      </p>
    )
  }
];
