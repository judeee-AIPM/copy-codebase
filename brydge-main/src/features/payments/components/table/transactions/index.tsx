'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';

import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import { EmptyTable } from '@/features/overview/components/recent-transactions/empty';
import { getBusinessTransactions } from '@/features/payments/api';
import { TransactionHistory } from '@/features/payments/types';
import { useTranslations } from '@/i18n';
import { useBusiness } from '@/store';

import { TransactionStatus, FilterState } from '..';

import {
  AllTransactionsColumnsDef,
  ReceivedTransactionsColumnsDef,
  SentTransactionsColumnsDef
} from './columns';
import { ErrorTable } from './error';
import AllPaymentsFilter from './filter';

export interface TransactionsTableProps {
  onRowClick: (transaction: TransactionHistory) => void;
  status: TransactionStatus;
  onFilterChange: (filters: FilterState) => void;
}

export default function TransactionsTable({
  onRowClick,
  status,
  onFilterChange
}: TransactionsTableProps) {
  const t = useTranslations('payments.tables.columns');
  const columns = useMemo(() => {
    return status === 'sent'
      ? SentTransactionsColumnsDef(t)
      : status === 'received'
        ? ReceivedTransactionsColumnsDef(t)
        : AllTransactionsColumnsDef(t);
  }, [status, t]);

  const business = useBusiness((state) => state.business);
  const [page, setPage] = useState(1);
  const pageSize = 20;

  const { data, isLoading, error } = useSWR(
    [business?.id, status, page, pageSize],
    ([id, status, page, pageSize]) =>
      getBusinessTransactions(id, status, page, pageSize)
  );

  useEffect(() => {
    setPage(1);
  }, [status]);

  const transactions: TransactionHistory[] = data?.data?.transactions ?? [];

  const total = data?.data?.total ?? transactions.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  const handleRowClick = useCallback(
    (tx: TransactionHistory) => onRowClick(tx),
    [onRowClick]
  );

  return (
    <div className='space-y-4'>
      {status === 'all' ? (
        <AllPaymentsFilter onFilterChange={onFilterChange} />
      ) : null}

      <DataTable<TransactionHistory, unknown>
        emptyComponent={<EmptyTable type='no-transaction' />}
        errorComponent={<ErrorTable />}
        hasError={!!error}
        isLoading={isLoading}
        data={transactions ?? []}
        columns={columns}
        onRowClick={handleRowClick}
      />

      <div className='flex items-center justify-between text-sm text-muted-foreground'>
        <p>
          Viewing {total === 0 ? 0 : start}-{end} of {total} results
        </p>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Back
          </Button>
          <Button
            variant='outline'
            size='sm'
            disabled={page === totalPages || totalPages === 0}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
