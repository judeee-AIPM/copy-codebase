// import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import MobileMoneyIcon from '@/assets/icons/mobile-money-icon.svg';
import TransferIcon from '@/assets/icons/transfer-icon.svg';
import { Avatar } from '@/components/ui/avatar';
// import { TransactionHistory } from '@/features/payments/types';
// import { TransactionType } from '@/features/payments/types/enums';
// import { PaymentMethodLabels } from '@/features/payments/utils/transactions';
import { TFunction } from '@/i18n/types';
import { formatCurrencyWithSymbol } from '@/lib/currency';
import { cn, koboToNaira } from '@/lib/utils';
import { Currencies } from '@/types/currency';

export const SentTransactionsColumnsDef = (
  i18n: TFunction<'payments.tables.columns'>
) => [
  {
    accessorKey: 'created_at',
    header: i18n('date'),
    cell: ({ row }) => {
      return (
        <p className='text-grey-700'>
          {format(row.original.created_at, 'MMMM do, yyyy')}
        </p>
      );
    }
  },
  {
    accessorKey: 'sender_account_name',
    header: i18n('to'),
    cell: ({ row }) => {
      const name = [
        row.original.recipient_name,
        row.original.sender_account_name,
        `${row.original.vendor_firstname} ${row.original.vendor_lastname}`.trim()
      ].find((v) => v && v.trim() !== '');

      return (
        <div className='flex items-center gap-2 py-1'>
          <Avatar
            alt={name}
            src={''}
            className='h-8 w-8 border-none bg-brand-primary text-[10px] font-semibold text-white'
          />
          <p className='text-grey-800'>{name}</p>
        </div>
      );
    }
  },
  {
    accessorKey: 'purpose',
    header: i18n('payment_method'),
    cell: ({ row }) => (
      <div className='flex items-center gap-2.5'>
        {row.original.purpose.toLowerCase() === 'withdrawal' && (
          <TransferIcon className='text-grey-800' />
        )}
        {row.original.purpose.toLowerCase() === 'charge' && (
          <TransferIcon className='text-grey-800' />
        )}
        {row.original.purpose.toLowerCase() === 'deposit' && (
          <MobileMoneyIcon className='text-grey-800' />
        )}
        <p className='text-grey-700'>{row.original.purpose}</p>
      </div>
    )
  },
  {
    accessorKey: 'account',
    header: i18n('account'),
    cell: ({ row }) => (
      <p className='text-grey-700'>
        Brydge {row.original.source_currency} wallet
      </p>
    )
  },
  {
    accessorKey: 'amount',
    header: i18n('amount'),
    cell: ({ row }) => (
      <p className='font-medium text-grey-800'>
        {formatCurrencyWithSymbol(
          koboToNaira(row.original.source_amount),
          row.original.source_currency as Currencies
        )}
      </p>
    )
  }
];

export const ReceivedTransactionsColumnsDef = (
  i18n: TFunction<'payments.tables.columns'>
) => [
  {
    accessorKey: 'created_at',
    header: i18n('date'),
    cell: ({ row }) => {
      return (
        <p className='text-grey-700'>
          {format(row.original.created_at, 'MMMM do, yyyy')}
        </p>
      );
    }
  },
  {
    accessorKey: 'sender_account_name',
    header: i18n('from'),
    cell: ({ row }) => {
      const name = [
        row.original.recipient_name,
        row.original.sender_account_name,
        `${row.original.vendor_firstname} ${row.original.vendor_lastname}`.trim()
      ].find((v) => v && v.trim() !== '');

      return (
        <div className='flex items-center gap-2 py-1'>
          <Avatar
            alt={name}
            src={''}
            className='h-8 w-8 border-none bg-brand-primary text-[10px] font-semibold text-white'
          />
          <p className='text-grey-800'>{name}</p>
        </div>
      );
    }
  },
  {
    accessorKey: 'purpose',
    header: i18n('payment_method'),
    cell: ({ row }) => (
      <div className='flex items-center gap-2.5'>
        {row.original.purpose.toLowerCase() === 'withdrawal' && (
          <TransferIcon className='text-grey-800' />
        )}
        {row.original.purpose.toLowerCase() === 'charge' && (
          <TransferIcon className='text-grey-800' />
        )}
        {row.original.purpose.toLowerCase() === 'deposit' && (
          <MobileMoneyIcon className='text-grey-800' />
        )}
        <p className='text-grey-700'>{row.original.purpose}</p>
      </div>
    )
  },
  {
    accessorKey: 'account',
    header: i18n('account'),
    cell: ({ row }) => (
      <p className='text-grey-700'>
        Brydge {row.original.destination_currency} Wallet
      </p>
    )
  },
  {
    accessorKey: 'amount',
    header: i18n('amount'),
    cell: ({ row }) => (
      <p className='font-medium text-brand-dark'>
        +
        {formatCurrencyWithSymbol(
          koboToNaira(row.original.destination_amount),
          row.original.destination_currency as Currencies
        )}
      </p>
    )
  }
];

export const AllTransactionsColumnsDef = (
  i18n: TFunction<'payments.tables.columns'>
) => [
  {
    accessorKey: 'created_at',
    header: i18n('date'),
    cell: ({ row }) => {
      return (
        <p className='text-grey-700'>
          {format(row.original.created_at, 'MMMM do, yyyy')}
        </p>
      );
    }
  },
  {
    accessorKey: 'sender_account_name',
    header: i18n('to_from'),
    cell: ({ row }) => {
      const name = [
        row.original.recipient_name,
        row.original.sender_account_name,
        `${row.original.vendor_firstname} ${row.original.vendor_lastname}`.trim()
      ].find((v) => v && v.trim() !== '');

      return (
        <div className='flex items-center gap-2 py-1'>
          <Avatar
            alt={name}
            src=''
            className='h-8 w-8 border-none bg-brand-primary text-[10px] font-semibold text-white'
          />
          <p className='text-grey-800'>{name}</p>
        </div>
      );
    }
  },
  {
    accessorKey: 'purpose',
    header: i18n('payment_method'),
    cell: ({ row }) => (
      <div className='flex items-center gap-2.5'>
        {row.original.purpose.toLowerCase() === 'withdrawal' && (
          <TransferIcon className='text-grey-800' />
        )}
        {row.original.purpose.toLowerCase() === 'charge' && (
          <TransferIcon className='text-grey-800' />
        )}
        {row.original.purpose.toLowerCase() === 'deposit' && (
          <MobileMoneyIcon className='text-grey-800' />
        )}
        <p className='text-grey-700'>{row.original.purpose}</p>
      </div>
    )
  },
  {
    accessorKey: 'account',
    header: i18n('account'),
    cell: ({ row }) => (
      <p className='text-grey-700'>
        Brydge{' '}
        {row.original.transaction_type === 'credit'
          ? row.original.destination_currency
          : row.original.source_currency}{' '}
        Wallet
      </p>
    )
  },
  {
    accessorKey: 'amount',
    header: i18n('amount'),
    cell: ({ row }) => (
      <p
        className={cn(
          'font-medium',
          row.original.transaction_type === 'credit'
            ? 'text-grey-800'
            : 'text-grey-700'
        )}
      >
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
