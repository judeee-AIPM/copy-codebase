'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import countries from '@/constants/countries';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useFormatter, useTranslations } from '@/i18n';
import { cn, koboToNaira } from '@/lib/utils';

export const BankTransfer = ({ currency, account }) => {
  const t = useTranslations('wallets.bank_transfer');
  const { copyFn, status } = useCopyToClipboard();
  const format = useFormatter();
  const curr = countries?.find((c) => c.code === currency.code);

  return (
    <div className='space-y-10'>
      <div className='inline-flex gap-2 rounded-lg border'>
        <div className='flex items-center gap-2 rounded-lg bg-brand-bg p-4'>
          <div className='flex h-8 w-8 items-center justify-center rounded-full'>
            <span className='text-2xl'>{curr?.icon}</span>
            {/* <currency.icon className='h-8 w-8 rounded-full' /> */}
          </div>
          <p className='text-sm font-semibold text-grey-800'>{currency.code}</p>
        </div>

        <div className='space-y-2 p-4'>
          <p className='text-xs font-medium uppercase text-grey-500'>
            Account Balance:
          </p>
          <p className='text-xl font-bold'>
            {format.number(koboToNaira(account.balance), {
              currency: currency.code,
              currencyDisplay: 'narrowSymbol',
              style: 'currency'
            })}
          </p>
        </div>
      </div>

      <div className=''>
        <p className='text-sm text-grey-600'>
          {t('description', { currency: currency.code })}
        </p>
      </div>
      {account?.accounts?.map((acc) => (
        <div key={acc.id}>
          <div className='space-y-3'>
            <Item title={t('account_name')} value={acc.account_name} />
            <Item
              title={t('account_number')}
              value={acc.account_number}
              canCopy
            />
            <Item title={t('bank_name')} value={acc.bank_name} canCopy />
          </div>

          <div className='mt-4'>
            <Button
              className='px-6'
              onClick={() =>
                copyFn(
                  formatObjectToString({
                    account_name: acc.account_name,
                    account_number: acc.account_number,
                    bank_name: acc.bank_name
                  }),
                  `${t('accout_details')} ${t('copied')} 🎉`
                )
              }
            >
              {t('copy_btn')} {status === 'success' && <CheckIcon />}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};

const Item = ({
  title,
  value,
  canCopy
}: {
  title: string;
  value: string;
  canCopy?: boolean;
}) => {
  const t = useTranslations('wallets.bank_transfer');
  const { copyFn, status } = useCopyToClipboard();

  return (
    <div className='flex items-end justify-between gap-1 text-sm'>
      <p className='font-medium text-grey-600'>{title}:</p>

      <div className='flex items-center gap-1'>
        <p className='font-semibold text-grey-800'>{value}</p>
        {canCopy && (
          <Button
            className={cn(
              'h-auto w-auto p-1.5 text-brand-primary',
              status === 'success' ? 'animate-ping' : ''
            )}
            onClick={() => copyFn(value, `${title} ${t('copied')} 🎉`)}
            size='icon'
            variant='ghost'
          >
            {status === 'success' ? <CheckIcon /> : <CopyIcon />}
          </Button>
        )}
      </div>
    </div>
  );
};

function formatObjectToString(obj: Record<string, any>): string {
  return Object.entries(obj)
    .map(([key, value]) => {
      const formattedKey = key
        .replace(/_/g, ' ')
        .replace(/\b\w/g, (char) => char.toUpperCase());

      return `${formattedKey}\n${value}`;
    })
    .join('\n\n');
}
