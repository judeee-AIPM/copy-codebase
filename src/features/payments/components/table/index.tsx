'use client';

import { Search } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';

import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { useBusiness } from '@/store';

import { getBusinessTransactions } from '../../api';
import { TransactionHistory } from '../../types';
import DateMobileFilter from '../mobile-sheets/date-filter';
import TransactionFilters from '../mobile-sheets/transaction-filters';
import TransactionDetails from '../transactions/details';
import {
  ReceivedTransactionHistory,
  SentTransactionHistory
} from '../transactions/mobile';

import TransactionsTable from './transactions';

export interface FilterState {
  date?: string;
  dateRange?: { from: Date; to: Date };
  paymentMethods?: string[];
  accounts?: string[];
  statuses?: string[];
  categories?: string[];
  currency?: string;
}

const TabsData = (i18n: TFunction<'payments.tabs'>) => [
  { label: i18n('sent'), value: 'sent' },
  { label: i18n('received'), value: 'received' },
  { label: i18n('all'), value: 'all' }
];

export type TransactionStatus = 'sent' | 'received' | 'all';

export default function PaymentsTable() {
  const [searchInput, setSearchInput] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [status, setStatus] = useState<TransactionStatus>('all');
  const [transaction, setTransaction] = useState<null | TransactionHistory>(
    null
  );
  const [page, setPage] = useState(1);
  const [filteredTransactions, setFilteredTransactions] = useState<
    TransactionHistory[]
  >([]);
  const [filters, setFilters] = useState<FilterState>({});

  const isMobile = useIsMobile();
  const t = useTranslations('payments.tabs');
  const td = useTranslations('payments.details.fields');
  const searchParams = useSearchParams();
  const urlCurrency = useMemo(
    () => searchParams.get('currency')?.toUpperCase() || undefined,
    [searchParams]
  );

  function viewTransactionDetails(txn: TransactionHistory) {
    setDetailsOpen(true);
    setTransaction(txn);
  }

  const business = useBusiness((state) => state.business);
  const pageSize = 20;

  const apiDateFrom = filters.dateRange?.from;
  const apiDateTo = filters.dateRange?.to;
  const apiCurrency = filters.currency || urlCurrency;

  const { data, isLoading } = useSWR(
    [
      business?.id,
      status,
      page,
      pageSize,
      apiDateFrom ? apiDateFrom.toString() : undefined,
      apiDateTo ? apiDateTo.toString() : undefined,
      apiCurrency
    ],
    ([
      id,
      status,
      page,
      pageSize
      // , from, to, currency
    ]) =>
      getBusinessTransactions(
        id as string,
        status as any,
        page as number,
        pageSize as number,
        apiDateFrom,
        apiDateTo,
        apiCurrency
      )
  );

  useEffect(() => {
    setPage(1);
  }, [status]);

  useEffect(() => {
    if (urlCurrency) {
      setFilters((prev) => ({ ...prev, currency: urlCurrency }));
      setPage(1);
    }
  }, [urlCurrency]);

  useEffect(() => {
    if (data?.data?.transactions) {
      applyFilters(data?.data?.transactions);
    }
  }, [filters, searchInput, data?.data?.transactions]);

  const applyFilters = (txns: TransactionHistory[]) => {
    let filtered = [...txns];

    if (searchInput) {
      filtered = filtered.filter((t) =>
        (
          t.sender_account_name ||
          t.recipient_name ||
          t.vendor_firstname + ' ' + t.vendor_lastname
        )
          .toLowerCase()
          .includes(searchInput.toLowerCase())
      );
    }

    if (filters.date && filters.date !== 'all') {
      const now = new Date();
      const startDate = new Date();

      switch (filters.date) {
        case 'today':
          startDate.setHours(0, 0, 0, 0);
          break;
        case 'seven_days':
          startDate.setDate(now.getDate() - 7);
          break;
        case 'thirty_days':
          startDate.setDate(now.getDate() - 30);
          break;
        case 'three_months':
          startDate.setMonth(now.getMonth() - 3);
          break;
        case 'six_months':
          startDate.setMonth(now.getMonth() - 6);
          break;
      }
      filtered = filtered.filter((t) => new Date(t.created_at) >= startDate);
    }

    if (filters.dateRange?.from && filters.dateRange?.to) {
      filtered = filtered.filter((t) => {
        const txnDate = new Date(t.created_at);
        return (
          txnDate >= filters.dateRange!.from && txnDate <= filters.dateRange!.to
        );
      });
    }

    if (filters.statuses?.length) {
      filtered = filtered.filter((t) => {
        const statusMap: Record<string, string> = {
          success: 'successful',
          pending: 'pending',
          failed: 'failed'
        };
        return filters.statuses!.some(
          (s) => statusMap[s] === t.transaction_status
        );
      });
    }

    if (filters.currency) {
      const code = filters.currency.toUpperCase();
      filtered = filtered.filter(
        (t) => t.source_currency === code || t.destination_currency === code
      );
    }

    if (filters.paymentMethods?.length) {
      filtered = filtered.filter(() =>
        filters.paymentMethods!.includes('bank_transfer')
      );
    }

    if (filters.accounts?.length) {
      filtered = filtered.filter((t) => {
        if (filters.accounts!.includes('ngn_wallet')) {
          return (
            t.source_currency === 'NGN' || t.destination_currency === 'NGN'
          );
        }
        return true;
      });
    }

    setFilteredTransactions(filtered);
  };

  const handleFiltersChange = (newFilters: FilterState) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPage(1);
    if (newFilters.categories?.includes('sent')) {
      setStatus('sent');
    } else if (newFilters.categories?.includes('received')) {
      setStatus('received');
    } else {
      setStatus('all');
    }
  };

  const handleStatusChange = (value: string) => {
    setStatus(value as TransactionStatus);
    setPage(1);
  };

  const total = data?.data?.total ?? data?.data?.transactions?.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  const mobileSectionTitle = urlCurrency
    ? `${urlCurrency} Transactions`
    : 'RECENT TRANSACTIONS';

  return (
    <>
      {isMobile ? (
        <div>
          <div className='flex w-full flex-col gap-4'>
            <div className='flex w-full items-center gap-2 rounded-full bg-[#EEF0EE] p-3'>
              <Search width={20} height={20} />
              <input
                placeholder='Search'
                className='w-full bg-transparent text-sm outline-none placeholder:text-grey-500'
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>

            <div className='flex items-center gap-2'>
              <div className='flex-1'>
                <DateMobileFilter onFilterChange={handleFiltersChange} />
              </div>
              <TransactionFilters onFilterChange={handleFiltersChange} />
            </div>
          </div>

          <div className='mt-3'>
            <p className='py-3 text-xs font-medium text-grey-500'>
              {mobileSectionTitle}
            </p>

            {isLoading ? (
              <div className='flex min-h-[400px] w-full items-center justify-center rounded-xl border border-divider-secondary bg-surface-alternate'>
                <div className='flex flex-col items-center gap-3'>
                  <div className='border-grey-200 h-8 w-8 animate-spin rounded-full border-4 border-t-brand-primary' />
                  <p className='text-sm text-grey-500'>
                    Loading transactions...
                  </p>
                </div>
              </div>
            ) : (
              <div className='flex flex-col gap-3'>
                {filteredTransactions.map((transaction, i) => (
                  <div
                    key={i}
                    onClick={() => viewTransactionDetails(transaction)}
                  >
                    {transaction.transaction_type === 'credit' ? (
                      <ReceivedTransactionHistory
                        t={td}
                        transaction={transaction}
                      />
                    ) : (
                      <SentTransactionHistory
                        t={td}
                        transaction={transaction}
                      />
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className='mt-4 flex items-center justify-between text-sm text-muted-foreground'>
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
      ) : (
        <Tabs
          onValueChange={handleStatusChange}
          defaultValue='all'
          className='w-full'
        >
          <TabsList className='mb-4 w-full justify-start rounded-none bg-surface-primary p-0'>
            {TabsData(t).map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TransactionsTable
            status={status}
            onRowClick={viewTransactionDetails}
            onFilterChange={handleFiltersChange}
          />
        </Tabs>
      )}

      {transaction && detailsOpen ? (
        <TransactionDetails
          isOpen={detailsOpen}
          transaction={transaction}
          toggleOpen={(value) => setDetailsOpen(value)}
        />
      ) : null}
    </>
  );
}
