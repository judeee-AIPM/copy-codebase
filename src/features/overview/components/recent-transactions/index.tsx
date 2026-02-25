'use client';

import { format } from 'date-fns';
import { MoveLeft, MoveRight } from 'lucide-react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import useSWR from 'swr';

import { DataTable } from '@/components/data-table';
import { Separator } from '@/components/ui/separator';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';
import { formatCurrencyWithoutSymbol } from '@/lib/currency';
import { koboToNaira } from '@/lib/utils';
import { useBusiness } from '@/store';

import { getBusinessTransactions } from '../../api';

import {
  RecentTransactionsColumnsDef,
  RecentTransactionsDataType
} from './columns';
import { EmptyTable } from './empty';
import { ErrorTable } from './error';

type Range = '1D' | '1W' | '1M' | '1Q' | '1Y' | 'CUSTOM';

interface Props {
  dateFrom?: Date;
  dateTo?: Date;
  label?: string;
}

export const RecentTransactionsTable = ({ dateFrom, dateTo, label }: Props) => {
  const t = useTranslations('overview.recent_transactions');
  const business = useBusiness((state) => state.business);

  const { data, error, isLoading } = useSWR(
    business?.id
      ? [
          `/transactions/business/${business.id}`,
          dateFrom?.toISOString(),
          dateTo?.toISOString()
        ]
      : null,
    () => getBusinessTransactions(business.id, dateFrom, dateTo)
  );

  const columns = useMemo(() => RecentTransactionsColumnsDef(t), [t]);

  const [range, setRange] = useState<Range>('1D');

  const transactions = data?.data?.transactions ?? [];

  const filteredMobileTx = useMemo(() => {
    const now = new Date();
    let start = new Date(now);

    switch (range) {
      case '1D':
        start.setDate(now.getDate() - 1);
        break;
      case '1W':
        start.setDate(now.getDate() - 7);
        break;
      case '1M':
        start.setMonth(now.getMonth() - 1);
        break;
      case '1Q':
        start.setMonth(now.getMonth() - 3);
        break;
      case '1Y':
        start.setFullYear(now.getFullYear() - 1);
        break;
      case 'CUSTOM':
        start = new Date(0);
        break;
    }

    return transactions
      .filter((tx) => new Date(tx.created_at) >= start)
      .slice(0, 20);
  }, [transactions, range]);

  return (
    <div className='h-full'>
      <div className='flex h-full flex-col justify-between space-y-3 rounded-xl border-divider-secondary shadow-sm md:border md:bg-white md:p-4'>
        <div className='space-y-3'>
          <div className='max-md:hidden'>
            <h2 className='font-semibold text-grey-800'>{t('title')}</h2>
            <p className='text-xs font-medium text-grey-400'>
              {label ?? t('this_month')}
            </p>
          </div>

          <div className='hidden md:block'>
            <DataTable<RecentTransactionsDataType, unknown>
              emptyComponent={<EmptyTable type='no-transaction' />}
              errorComponent={<ErrorTable />}
              hasError={!!error}
              isLoading={isLoading}
              data={transactions.slice(0, 4)}
              columns={columns}
            />
          </div>

          <div className='w-full md:hidden'>
            <div className='mb-3 flex w-full items-center gap-2 pb-1 max-xxsm:flex-col'>
              <div className='flex gap-2 max-xxsm:w-full'>
                {(['1D', '1W', '1M', '1Q', '1Y'] as Range[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={
                      'min-w-[44px] shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ' +
                      (range === r
                        ? 'bg-brand-primary text-white'
                        : 'bg-surface-alternate text-grey-700')
                    }
                  >
                    {r}
                  </button>
                ))}
              </div>
              <button
                key={'CUSTOM'}
                onClick={() => {
                  setRange('CUSTOM');
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new Event('openDateRangeSelector'));
                  }
                }}
                className={
                  'block min-w-[44px] shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ' +
                  (range === 'CUSTOM'
                    ? 'bg-brand-primary text-white'
                    : 'bg-surface-alternate text-grey-700')
                }
              >
                Custom
              </button>
            </div>

            <h2 className='mb-3 text-sm font-medium text-grey-400'>
              {t('title')}
            </h2>

            <div className='space-y-2'>
              {filteredMobileTx.length === 0 ? (
                <EmptyTable type='no-transaction' />
              ) : (
                filteredMobileTx.map((tx) => {
                  const isCredit = tx.transaction_type === 'credit';

                  const name =
                    tx.recipient_name?.trim() ||
                    tx.sender_account_name?.trim() ||
                    `${tx.vendor_firstname ?? ''} ${tx.vendor_lastname ?? ''}`.trim();

                  const amount = isCredit
                    ? formatCurrencyWithoutSymbol(
                        koboToNaira(tx.destination_amount),
                        tx.destination_currency
                      )
                    : formatCurrencyWithoutSymbol(
                        koboToNaira(tx.source_amount),
                        tx.source_currency
                      );

                  const statusLabel =
                    tx.transaction_status === 'successful'
                      ? 'Completed'
                      : tx.transaction_status === 'pending'
                        ? 'Pending'
                        : 'Failed';

                  return (
                    <div
                      key={tx.id}
                      className='rounded-xl border border-divider-secondary bg-surface-alternate p-3'
                    >
                      <div className='flex items-start justify-between gap-2'>
                        <div className='flex min-w-0 items-start gap-2'>
                          <span className='mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface-alternate'>
                            {isCredit ? (
                              <MoveRight className='h-3.5 w-3.5 text-grey-800' />
                            ) : (
                              <MoveLeft className='h-3.5 w-3.5 text-grey-800' />
                            )}
                          </span>

                          <div className='min-w-0'>
                            <p className='truncate text-sm text-grey-700'>
                              {isCredit ? 'Received from ' : 'Sent to '}
                              <span className='font-medium text-grey-800 xsm:hidden'>
                                {name.slice(0, 10) || '—'}
                              </span>
                              <span className='font-medium text-grey-800 max-xsm:hidden'>
                                {name || '—'}
                              </span>
                            </p>
                          </div>
                        </div>

                        <p className='shrink-0 whitespace-nowrap text-xs text-grey-600'>
                          {format(new Date(tx.created_at), 'dd MMM')}
                        </p>
                      </div>

                      <div className='mt-1 flex items-center justify-between gap-2'>
                        <p className='truncate text-sm font-medium text-grey-800'>
                          {(isCredit
                            ? tx.destination_currency
                            : tx.source_currency) + amount}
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
                })
              )}
            </div>
          </div>
        </div>

        <div>
          <Separator className='my-4' />
          <div className='flex items-center justify-between gap-4'>
            <Link
              className='text-sm font-medium text-brand-primary'
              href={paths.dashboard.payments.root()}
            >
              {t('view')}
            </Link>
            <p className='text-xs text-grey-400'>{t('updated')} 25mins ago</p>
          </div>
        </div>
      </div>
    </div>
  );
};
