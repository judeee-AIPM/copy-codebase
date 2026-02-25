'use client';

import { startOfMonth } from 'date-fns';
import { useState } from 'react';

import { CashflowChart } from './cashflow-chart';
import DateRangeSelector from './date-range-selector';
import { ExchangeRatesCard } from './exchange-rates';
import { OutstandingInvoicesCard } from './outstanding-invoices';
import { QuickActions } from './quick-actions';
import { RecentTransactionsTable } from './recent-transactions';
import { TopCustomersBySpendCard } from './top-customers';
import { WalletBalanceCard } from './wallet-balance';

type Range = { from: Date; to: Date };

interface Props {
  title: string;
}

export default function OverviewContent({ title }: Props) {
  const [range, setRange] = useState<Range>({
    from: startOfMonth(new Date()),
    to: new Date()
  });
  const [label, setLabel] = useState<string>('This month');

  return (
    <>
      <div className='flex w-full items-center justify-between pb-3'>
        <h2 className='text-xl font-semibold leading-[32px] tracking-[-0.8px] text-grey-800'>
          {title}
        </h2>
        <div className='max-md:hidden'>
          <DateRangeSelector
            onChange={(r) => setRange(r)}
            onChangeLabel={(l) => setLabel(l)}
          />
        </div>
      </div>

      <div className='flex flex-col gap-4 max-md:pt-4 md:gap-[28px]'>
        <div className='grid gap-4 md:grid-cols-2 md:gap-3'>
          <WalletBalanceCard />
          <ExchangeRatesCard />

          <QuickActions />
        </div>

        <div className='grid gap-3 md:grid-cols-3'>
          <div className='md:col-span-2'>
            <RecentTransactionsTable
              dateFrom={range.from}
              dateTo={range.to}
              label={label}
            />
          </div>
          <CashflowChart
            dateFrom={range.from}
            dateTo={range.to}
            label={label}
          />
        </div>

        <div className='grid gap-3 md:grid-cols-2'>
          <OutstandingInvoicesCard />
          <TopCustomersBySpendCard />
        </div>
      </div>
    </>
  );
}
