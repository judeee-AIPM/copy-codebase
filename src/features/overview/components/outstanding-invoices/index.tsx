'use client';
import Link from 'next/link';
import React, { useMemo } from 'react';
import useSWR from 'swr';

import { DataTable } from '@/components/data-table';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { paths } from '@/config/paths';
// import OutstandingInvoicesMockData from '@/constants/data/outstanding-invoices.json';
import { useFormatter, useTranslations } from '@/i18n';
import { useBusiness } from '@/store';

import { getOutstandingInvoice } from '../../api';

import {
  OutstandingInvoiceColumnsDef,
  OutstandingInvoiceDataType
} from './columns';
import ProgressBar from './progress-bar';

export function OutstandingInvoicesCard() {
  const initialDate = new Date();
  const format = useFormatter();
  const t = useTranslations('overview.outstanding_invoices');
  const business = useBusiness((state) => state.business);

  const { data } = useSWR(
    business?.id ? `/invoices/overdue-summary/${business.id}` : null,
    () => getOutstandingInvoice(business.id)
  );

  const colorMap = {
    'More than 30 days overdue': 'bg-warning-600',
    '14 to 30 days overdue': 'bg-warning-300',
    '7 to 14 days overdue': 'bg-warning-200',
    'Not yet past due': 'bg-blue-400',
    'Less than 7 days overdue': 'bg-blue-200'
  };

  const columns = useMemo(() => OutstandingInvoiceColumnsDef(t), [t]);

  function getOverdueFractions(data) {
    const total = data.reduce((sum, d) => sum + d.total_due, 0) || 1;
    return Object.entries(colorMap).map(([category, color]) => {
      const item = data.find((d) => d.overdue_category === category);
      const fraction = item ? (item.total_due / total) * 100 : 0;
      return { color, fraction };
    });
  }

  return (
    <Card className='border-[0.5px] border-divider-secondary p-4 shadow-sm'>
      <CardHeader className='p-0 pb-4 shadow-none'>
        <CardTitle className='text-base font-semibold'>{t('title')}</CardTitle>
      </CardHeader>
      <CardContent className='p-0'>
        <div className='flex flex-col gap-3 py-3'>
          <ProgressBar segments={getOverdueFractions(data?.data ?? [])} />

          <DataTable<OutstandingInvoiceDataType, unknown>
            isLoading={false}
            data={data?.data ?? []}
            columns={columns}
          />
        </div>
      </CardContent>
      <Separator className='my-4' />
      <CardFooter className='flex w-full items-center justify-between gap-2 p-0'>
        <Link
          className='text-sm font-medium text-brand-primary'
          href={paths.dashboard.invoices.root()}
        >
          {t('view')}
        </Link>

        <p className='text-xs text-grey-400'>
          {t('updated')}{' '}
          {format.relativeTime(
            new Date(initialDate.setMinutes(initialDate.getMinutes() - 15))
          )}
        </p>
      </CardFooter>
    </Card>
  );
}
