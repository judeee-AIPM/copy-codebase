// import { ColumnDef } from '@tanstack/react-table';
import React from 'react';

import MobileMoneyIcon from '@/assets/icons/mobile-money-icon.svg';
import TransferIcon from '@/assets/icons/transfer-icon.svg';
import { Avatar } from '@/components/ui/avatar';
import { TFunction } from '@/i18n/types';
import { formatCurrencyWithSymbol } from '@/lib/currency';
import { formatISODate, koboToNaira } from '@/lib/utils';
import { Currencies } from '@/types/currency';

export type RecentTransactionsDataType = {
  date: string;
  customerName: string;
  paymentMethod: string;
  account: string;
  amount: number;
  transactionType: number;
  isCharge: boolean;
};

export const RecentTransactionsColumnsDef = (
  i18n: TFunction<'overview.recent_transactions'>
) => [
  {
    accessorKey: 'created_at',
    header: i18n('table_column.date'),
    cell: ({ row }) => {
      return (
        <p className='text-grey-700'>
          {formatISODate(row.original.created_at)}
        </p>
      );
    }
  },
  {
    accessorKey: 'sender_account_name',
    header: i18n('table_column.to_from'),
    cell: ({ row }) => (
      <div className='flex items-center gap-2 py-1'>
        {(() => {
          const {
            recipient_name,
            sender_account_name,
            vendor_firstname,
            vendor_lastname
          } = row.original;

          const vendorName = [vendor_firstname, vendor_lastname]
            .filter(Boolean)
            .join(' ');
          const displayName =
            recipient_name?.trim() ||
            sender_account_name?.trim() ||
            vendorName ||
            'Unknown';

          return (
            <>
              <Avatar
                alt={displayName}
                src=''
                className='h-8 w-8 border-none bg-brand-primary text-[10px] font-semibold text-white'
              />
              <p className='text-grey-800'>{displayName}</p>
            </>
          );
        })()}
      </div>
    )
  },
  {
    accessorKey: 'purpose',
    header: i18n('table_column.payment_method'),
    cell: ({ row }) => (
      <div className='flex items-center gap-2.5'>
        {row.original.purpose.toLowerCase() === 'withdrawal' && (
          <TransferIcon className='text-grey-700' />
        )}
        {row.original.purpose.toLowerCase() === 'charge' && (
          <TransferIcon className='text-grey-700' />
        )}
        {row.original.purpose.toLowerCase() === 'deposit' && (
          <MobileMoneyIcon className='text-grey-700' />
        )}
        <p className='text-grey-700'>{row.original.purpose}</p>
      </div>
    )
  },
  {
    accessorKey: 'amount',
    header: i18n('table_column.amount'),
    cell: ({ row }) => (
      <p className='font-medium text-grey-700'>
        {row.original.transaction_type === 'credit' ? '+' : '-'}
        {formatCurrencyWithSymbol(
          koboToNaira(
            row.original.transaction_type === 'credit'
              ? row.original.destination_amount
              : row.original.source_amount
          ),
          row.original.transaction_type === 'credit'
            ? row.original.destination_currency
            : (row.original.source_currency as Currencies)
        )}
      </p>
    )
  }
];
