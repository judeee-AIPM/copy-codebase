'use client';
import Link from 'next/link';
import React from 'react';
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts';
import useSWR from 'swr';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent
} from '@/components/ui/chart';
import { Separator } from '@/components/ui/separator';
import { paths } from '@/config/paths';
import { useFormatter, useTranslations } from '@/i18n';
import { useBusiness } from '@/store';

import { getBusinessCashflow } from '../../api';

// const chartData = [
//   { inflow: 186, outflow: 80, date: 'Jan 2' },
//   { inflow: 305, outflow: 200, date: 'Jan 5' },
//   { inflow: 237, outflow: 120, date: 'Jan 8' },
//   { inflow: 73, outflow: 190, date: 'Jan 12' },
//   { inflow: 209, outflow: 130, date: 'Jan 20' },
//   { inflow: 214, outflow: 140, date: 'Jan 24' }
// ];

const chartConfig = {
  inflow: {
    label: 'Inflow',
    color: 'hsl(var(--chart-1))'
  },
  outflow: {
    label: 'Outflow',
    color: 'hsl(var(--chart-2))'
  }
} satisfies ChartConfig;

interface Props {
  dateFrom?: Date;
  dateTo?: Date;
  label?: string;
}

export function CashflowChart({ dateFrom, dateTo, label }: Props) {
  const t = useTranslations('overview.cash_flow');
  const format = useFormatter();

  const business = useBusiness((state) => state.business);

  const { data } = useSWR(
    business?.id
      ? [
          `/transactions/cash-inflow/${business.id}`,
          dateFrom?.toISOString(),
          dateTo?.toISOString()
        ]
      : null,
    () => getBusinessCashflow(business.id, dateFrom, dateTo)
  );

  const initialDate = new Date();
  const values = Array.isArray(data?.data)
    ? data.data.flatMap((item) => [item.inflow, item.outflow])
    : [];

  const minValue = values.length ? Math.min(...values) : 0;
  const maxValue = values.length ? Math.max(...values) : 0;

  return (
    <Card className='flex flex-1 flex-col justify-between border-[0.5px] border-divider-secondary p-4'>
      <CardHeader className='p-0 pb-4'>
        <CardTitle className='text-base font-semibold'>{t('title')}</CardTitle>
        <CardDescription className='text-xs font-medium'>
          {label ?? t('this_month')}
        </CardDescription>
      </CardHeader>
      <CardContent className='p-0'>
        <ChartContainer config={chartConfig} className='h-full'>
          <LineChart
            accessibilityLayer
            data={data?.data ?? []}
            margin={{
              left: 12,
              right: 12
            }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey='date'
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              //   tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis
              domain={[minValue, maxValue]}
              axisLine={false}
              tickLine={false}
              tickFormatter={(number) =>
                `${Number(number.toFixed(2)).toLocaleString()}`
              }
              className='text-xs text-grey-400'
            />

            <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
            <Line
              dataKey='inflow'
              type='monotone'
              stroke='var(--color-inflow)'
              strokeWidth={2}
              dot={false}
            />
            <Line
              dataKey='outflow'
              type='monotone'
              stroke='var(--color-outflow)'
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ChartContainer>
      </CardContent>
      <div>
        <Separator className='my-4' />
        <CardFooter className='p-0'>
          <div className='flex w-full items-center justify-between gap-2 text-sm'>
            <Link
              className='text-sm font-medium text-brand-primary'
              href={paths.dashboard.payments.root()}
            >
              {t('view')}
            </Link>

            <p className='text-xs text-grey-400'>
              {t('updated')}{' '}
              {format.relativeTime(
                new Date(initialDate.setMinutes(initialDate.getMinutes() - 30))
              )}
            </p>
          </div>
        </CardFooter>
      </div>
    </Card>
  );
}
