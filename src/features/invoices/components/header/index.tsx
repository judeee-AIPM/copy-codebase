'use client';
import { PlusIcon } from 'lucide-react';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import useSWR from 'swr';

import { Button } from '@/components/ui/button';
import { SelectOption } from '@/components/ui/select';
import { paths } from '@/config/paths';
import { useFormatter, useTranslations } from '@/i18n';
import { koboToNaira } from '@/lib/utils';
import { useBusiness } from '@/store';
import { Currencies } from '@/types/currency';

// import { getInvoiceOverview } from '../../api';
import { getInvoices } from '../../api/invoice';

export const InvoicesHeader = ({
  status,
  onStatusChange
}: {
  status: string;
  onStatusChange: (value: string) => void;
}) => {
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  const t = useTranslations('invoices');
  const format = useFormatter();
  const business = useBusiness((state) => state.business);

  const { data: invoicesData } = useSWR(
    business?.id ? `/invoices/business/${business.id}` : null,
    () => getInvoices(business.id)
  );

  const totalPaid = useMemo(() => {
    if (!invoicesData?.data) return 0;

    const paidInvoices = invoicesData.data.filter(
      (invoice: any) => invoice.status === 'paid'
    );

    const total = paidInvoices.reduce(
      (sum: number, invoice: any) => sum + (invoice.total_amount || 0),
      0
    );

    return koboToNaira(total);
  }, [invoicesData?.data]);

  const { overdueCount, unpaidCount } = useMemo(() => {
    const now = new Date();
    let overdue = 0;
    let unpaid = 0;
    if (Array.isArray(invoicesData?.data)) {
      for (const inv of invoicesData.data) {
        const isPaid = inv.status === 'paid';
        const due = new Date(inv.due_date);
        if (!isPaid && isFinite(due.getTime())) {
          if (due < now) overdue += 1;
          else unpaid += 1;
        }
      }
    }
    return { overdueCount: overdue, unpaidCount: unpaid };
  }, [invoicesData?.data]);

  return (
    <div>
      <div className='mb-2 flex flex-wrap items-end justify-between gap-4 md:mb-6'>
        <div>
          <h2 className='pb-1 text-[28px] font-semibold leading-[32px] tracking-[-0.8px] text-grey-800'>
            {t('title')}
          </h2>
        </div>
        <div className='relative flex items-center gap-3 max-md:hidden'>
          <div className='flex items-center gap-2'>
            <SelectOption
              value={status}
              onChange={(v) => onStatusChange(v)}
              className='h-9 min-h-0 border-0 shadow-none ring-0 focus:ring-0'
              showDropdownIcon
              options={[
                { label: 'All invoices', value: 'all' },
                { label: 'Paid invoices', value: 'paid' },
                { label: 'Overdue invoices', value: 'overdue' },
                { label: 'Unpaid invoices', value: 'unpaid' }
              ]}
            />
          </div>
          <Button
            onClick={() => setInvoiceModalOpen(!invoiceModalOpen)}
            variant='default'
          >
            <PlusIcon />
            <span>{t('new_button')}</span>
          </Button>
          {invoiceModalOpen && (
            <div className='absolute left-[5rem] top-[100%] z-50'>
              <div className='flex flex-col gap-1 rounded-xl bg-white shadow-lg'>
                <Link
                  href={paths.dashboard.invoices.create()}
                  className='flex w-full gap-4 text-nowrap py-2 pl-4 pr-8'
                >
                  Sales invoice
                </Link>
                <Link
                  href={paths.dashboard.invoices.createCommercial()}
                  className='flex w-full gap-4 text-nowrap py-2 pl-4 pr-8 text-grey-800'
                >
                  Commercial invoice
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className='mb-3 flex items-center gap-2 md:hidden'>
        <Button asChild variant='default' className='h-9'>
          <Link href={paths.dashboard.invoices.create()}>
            <PlusIcon className='h-4 w-4' />
            <span className='text-sm'>{t('new_button')}</span>
          </Link>
        </Button>
        <SelectOption
          value={status}
          onChange={(v) => onStatusChange(v)}
          className='h-9 min-h-0 border-0 shadow-none ring-0 focus:ring-0'
          options={[
            { label: 'All', value: 'all' },
            { label: 'Paid', value: 'paid' },
            { label: 'Overdue', value: 'overdue' },
            { label: 'Unpaid', value: 'unpaid' }
          ]}
        />
      </div>

      <div className='hidden grid-cols-3 justify-between divide-x divide-divider-primary rounded-lg border border-divider-secondary bg-white p-4 sm:grid'>
        <div className='w-full space-y-3 px-4 py-2'>
          <p className='text-2xl text-grey-800'>
            {format.number(totalPaid, {
              currency: Currencies.NGN,
              currencyDisplay: 'narrowSymbol',
              style: 'currency'
            })}
          </p>
          <p className='text-xs text-grey-500'>{t('cards.total_paid')}</p>
        </div>
        <Card amount={`${overdueCount}`} title={t('cards.overdue')} />
        <Card amount={`${unpaidCount}`} title={t('cards.unpaid')} />
      </div>

      <div className='rounded-lg border border-divider-secondary bg-white p-4 shadow-sm sm:hidden'>
        <div className='border-b-[0.5px] border-divider-secondary py-2'>
          <p className='text-2xl font-medium'>
            {format.number(totalPaid, {
              currency: Currencies.NGN,
              currencyDisplay: 'narrowSymbol',
              style: 'currency'
            })}
          </p>
          <p className='text-xs text-grey-500'>{t('cards.total_paid')}</p>
        </div>
        <div className='border-b-[0.5px] border-divider-secondary py-2'>
          <p className='text-xl font-semibold'>{overdueCount}</p>
          <p className='text-xs text-grey-500'>{t('cards.overdue')}</p>
        </div>
        <div className='py-2'>
          <p className='text-xl font-semibold'>{unpaidCount}</p>
          <p className='text-xs text-grey-500'>{t('cards.unpaid')}</p>
        </div>
      </div>
    </div>
  );
};

const Card = ({
  amount,
  title
}: {
  amount: React.ReactNode;
  title: string;
}) => {
  return (
    <div className='w-full space-y-3 px-4 py-2'>
      <h3 className='text-2xl font-medium'>{amount}</h3>
      <h4 className='text-xs font-medium text-grey-500'>{title}</h4>
      {/* <Button variant='link' className='px-0 hover:no-underline'>
        View
        <ArrowRightIcon />
      </Button> */}
    </div>
  );
};
