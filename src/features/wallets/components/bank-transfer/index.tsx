'use client';

import { CheckIcon, CopyIcon, XIcon } from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';

// import { FundAccountDataType } from '../../types';

const accountDetails = {
  account_name: 'Demo Account',
  account_number: '2323232323',
  bank_name: 'Brydge'
};

export const BankTransfer = ({ onCancel, data: { currency, account } }) => {
  const t = useTranslations('wallets.bank_transfer');
  const { copyFn, status } = useCopyToClipboard();

  return (
    <div className=''>
      <div className='flex items-center justify-between gap-4 border-b border-divider-secondary py-2 pl-4 pr-2'>
        <h2 className='text-xxs capitalize tracking-widest text-grey-500'>
          {currency.name}
        </h2>
        <Button
          onClick={onCancel}
          className='h-auto w-auto p-2'
          size='icon'
          variant='ghost'
        >
          <XIcon />
        </Button>
      </div>

      <div className='flex min-h-96 flex-col gap-24'>
        <div className='flex-1 space-y-4 p-4'>
          <div className='space-y-2.5'>
            <h2 className='text-sm font-semibold'>
              {t('title', { currency: currency.code })}
            </h2>
            <p className='text-xs text-grey-600'>
              {t('description', { currency: currency.code })}
            </p>
          </div>

          <div className='rounded-lg border border-divider-primary bg-white p-4'>
            <div className='space-y-4'>
              <Item title={t('account_name')} value={account.account_name} />
              <Item
                title={t('account_number')}
                value={account.account_number}
                canCopy
              />
              <Item title={t('bank_name')} value={account.bank_name} canCopy />
            </div>
          </div>
        </div>

        <div className='border-t p-2'>
          <Button
            className='w-full'
            onClick={() =>
              copyFn(
                formatObjectToString(accountDetails),
                `${t('accout_details')} ${t('copied')} 🎉`
              )
            }
          >
            {t('copy_btn')} {status === 'success' && <CheckIcon />}
          </Button>
        </div>
      </div>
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
    <div className='flex items-end justify-between'>
      <div className='space-y-1 text-xs'>
        <p className='text-grey-500'>{title}</p>
        <p className='font-medium text-grey-800'>{value}</p>
      </div>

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
