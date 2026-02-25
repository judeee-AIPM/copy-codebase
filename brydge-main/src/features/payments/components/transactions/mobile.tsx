import { format } from 'date-fns';
import { MoveLeft, MoveRight } from 'lucide-react';

// Icons replaced with MoveLeft/MoveRight to match mobile cards UI
// import { RecentTransactionsDataType } from '@/features/overview/components/recent-transactions/columns';
// import { TFunction } from '@/i18n/types';
import { formatCurrencyWithoutSymbol } from '@/lib/currency';
import { koboToNaira } from '@/lib/utils';
import { Currencies } from '@/types/currency';

// import { TransactionHistory } from '../../types';

// type HistoryProps = {
//   transaction: TransactionHistory;
//   t: TFunction<'payments.details.fields'>;
// };

export function SentTransactionHistory({ transaction, t }) {
  const name = [
    transaction.recipient_name,
    transaction.sender_account_name,
    `${transaction.vendor_firstname} ${transaction.vendor_lastname}`.trim()
  ].find((v) => v && v.trim() !== '');

  const amount = formatCurrencyWithoutSymbol(
    koboToNaira(transaction.source_amount),
    Currencies[transaction.source_currency]
  );

  const statusLabel =
    transaction.transaction_status === 'successful'
      ? 'Completed'
      : transaction.transaction_status === 'pending'
        ? 'Pending'
        : 'Failed';

  return (
    <div className='rounded-xl border border-divider-secondary bg-surface-alternate p-3'>
      <div className='flex items-start justify-between gap-2'>
        <div className='flex min-w-0 items-start gap-2'>
          <span className='mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-alternate'>
            <MoveLeft className='h-3.5 w-3.5 text-grey-800' />
          </span>

          <div className='min-w-0'>
            <p className='truncate text-sm text-grey-700'>
              {t('to')}{' '}
              <span className='font-medium text-grey-800 xsm:hidden'>
                {name?.slice(0, 10) || '—'}
              </span>
              <span className='font-medium text-grey-800 max-xsm:hidden'>
                {name || '—'}
              </span>
            </p>
          </div>
        </div>

        <p className='shrink-0 whitespace-nowrap text-xs text-grey-600'>
          {format(new Date(transaction.created_at), 'dd MMM')}
        </p>
      </div>

      <div className='mt-1 flex items-center justify-between gap-2'>
        <p className='truncate text-sm font-medium text-grey-800'>
          {transaction.source_currency}
          {amount}
        </p>

        <span
          className={
            'shrink-0 text-xs font-medium ' +
            (statusLabel === 'Completed'
              ? 'text-success'
              : statusLabel === 'Pending'
                ? 'text-grey-500'
                : 'text-destructive')
          }
        >
          {statusLabel}
        </span>
      </div>
    </div>
  );
}

export function ReceivedTransactionHistory({ transaction, t }) {
  const name = transaction.sender_account_name;

  const amount = formatCurrencyWithoutSymbol(
    koboToNaira(transaction.destination_amount),
    Currencies[transaction.destination_currency]
  );

  const statusLabel =
    transaction.transaction_status === 'successful'
      ? 'Completed'
      : transaction.transaction_status === 'pending'
        ? 'Pending'
        : 'Failed';

  return (
    <div className='rounded-xl border border-divider-secondary bg-surface-alternate p-3'>
      <div className='flex items-start justify-between gap-2'>
        <div className='flex min-w-0 items-start gap-2'>
          <span className='mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-alternate'>
            <MoveRight className='h-3.5 w-3.5 text-grey-800' />
          </span>

          <div className='min-w-0'>
            <p className='truncate text-sm text-grey-700'>
              {t('from')}{' '}
              <span className='font-medium text-grey-800 xsm:hidden'>
                {name?.slice(0, 10) || '—'}
              </span>
              <span className='font-medium text-grey-800 max-xsm:hidden'>
                {name || '—'}
              </span>
            </p>
          </div>
        </div>

        <p className='shrink-0 whitespace-nowrap text-xs text-grey-600'>
          {format(new Date(transaction.created_at), 'dd MMM')}
        </p>
      </div>

      <div className='mt-1 flex items-center justify-between gap-2'>
        <p className='truncate text-sm font-medium text-grey-800'>
          {transaction.destination_currency}
          {amount}
        </p>

        <span
          className={
            'shrink-0 text-xs font-medium ' +
            (statusLabel === 'Completed'
              ? 'text-success'
              : statusLabel === 'Pending'
                ? 'text-grey-500'
                : 'text-destructive')
          }
        >
          {statusLabel}
        </span>
      </div>
    </div>
  );
}
