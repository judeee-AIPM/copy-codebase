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
// import TopCustomersMockData from '@/constants/data/top-customers.json';
import { useFormatter, useTranslations } from '@/i18n';
import { useBusiness } from '@/store';

import { getTopCustomers } from '../../api';

import { TopCustomersColumnsDef, TopCustomersDataType } from './columns';

export function TopCustomersBySpendCard() {
  const t = useTranslations('overview.top_customers_by_spend');
  const format = useFormatter();
  const initialDate = new Date();
  const business = useBusiness((state) => state.business);

  const { data } = useSWR(
    business?.id ? `/invoices/top-customers/${business.id}` : null,
    () => getTopCustomers(business.id)
  );

  const columns = useMemo(() => TopCustomersColumnsDef(t), [t]);

  return (
    <Card className='flex flex-col justify-between border border-divider-secondary p-4 shadow-sm'>
      <div>
        <CardHeader className='p-0 pb-4 shadow-none'>
          <CardTitle className='text-base font-semibold'>
            {t('title')}
          </CardTitle>
        </CardHeader>
        <CardContent className='p-0'>
          <DataTable<TopCustomersDataType, unknown>
            isLoading={false}
            data={data?.data || []}
            columns={columns}
          />
        </CardContent>
      </div>
      <div>
        <Separator className='my-4' />
        <CardFooter className='flex w-full items-center justify-between gap-2 p-0'>
          <Link
            className='text-sm font-medium text-brand-primary'
            href={paths.dashboard.customers.root()}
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
      </div>
    </Card>
  );
}
