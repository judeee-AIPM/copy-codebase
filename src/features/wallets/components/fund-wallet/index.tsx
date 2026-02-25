'use client';

import { ArrowLeftIcon, Loader2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import useSWR from 'swr';

import { Button, buttonVariants } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { paths } from '@/config/paths';
// import { supportedCurrencies } from '@/constants/currencies';
import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';
// import { useGetAllWallets } from '../../api/wallets';
import { useBusiness } from '@/store';

import { getBusinessWallets } from '../../api';

import { BankTransfer } from './bank-transfer';
import { DirectDebit } from './direct-debit';
import { Ussd } from './ussd';

const FUND_TYPES = [
  {
    label: 'Bank Transfer',
    value: 'bank-transfer'
  },
  {
    label: 'Direct Debit',
    value: 'direct-debit'
  },
  {
    label: 'USSD',
    value: 'ussd'
  }
] as const;

type FundType = (typeof FUND_TYPES)[number]['value'];

export const FundWallet = ({
  onBack
}: {
  isInModal?: boolean;
  onBack?: () => void;
}) => {
  const t = useTranslations('invoices.new_invoice.new_invoice_form');
  const searchParams = useSearchParams();
  const router = useRouter();

  const [type, setType] = useState<FundType>(
    (searchParams.get('type') as FundType) || 'bank-transfer'
  );

  const business = useBusiness((state) => state.business);

  const { data: wallets, isLoading: loadingWallets } = useSWR(
    business?.id ? `/wallets/business/${business.id}` : null,
    () => getBusinessWallets(business.id)
  );
  // const { data, isLoading: loadingWallets } = useGetAllWallets();

  // const curr = wallets?.data?.find((c) => c.currency === 'NGN');

  // const accountData = {
  //   ...curr,
  //   currency: supportedCurrencies.find((c) => c.value === curr?.currency)
  // };

  const handleBack = () => {
    const referrer = document.referrer;
    const currentDomain = window.location.hostname;
    if (referrer && new URL(referrer).hostname === currentDomain) {
      router.back();
    } else {
      router.push(paths.dashboard.wallets.root());
    }
    onBack?.();
  };

  const onChooseTab = (value: FundType) => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    if (!value) {
      current.delete('type');
    } else {
      current.set('type', value);
    }
    setType(value);
  };

  // logger({ wallets });

  return (
    <div>
      <div className='sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b bg-surface-primary px-4 py-3'>
        <div className='flex items-center gap-2'>
          <Button variant='ghost' onClick={handleBack}>
            <ArrowLeftIcon />
            <span>{t('back')}</span>
          </Button>
          <Separator orientation='vertical' className='h-6' />
          <div className='space-y-1 px-2'>
            <h2 className='whitespace-nowrap font-semibold text-grey-800'>
              Fund account
            </h2>
          </div>
        </div>
      </div>

      <div className='mx-auto max-w-screen-lg px-4 py-8'>
        <div className='pb-4'>
          <p className='text-sm text-grey-500'>
            Select a fund type and proceed
          </p>
        </div>
        <RadioGroup
          onValueChange={onChooseTab}
          value={type}
          className='flex w-full justify-between gap-1 rounded-lg bg-surface-alternate p-1'
        >
          {FUND_TYPES.map((f) => (
            <div key={f.value} className='flex-1'>
              <label
                className={cn(
                  buttonVariants({
                    variant: type === f.value ? 'outline' : 'ghost',
                    className: 'w-full font-medium'
                  })
                )}
                htmlFor={f.value}
              >
                {f.label}
                <RadioGroupItem
                  className='sr-only'
                  id={f.value}
                  value={f.value}
                />
              </label>
            </div>
          ))}
        </RadioGroup>

        {loadingWallets && (
          <div className='flex min-h-56 flex-col items-center justify-center space-y-3 py-8 text-center'>
            <Loader2 className='h-6 w-6 animate-spin text-grey-500' />
            <p className='text-sm font-medium text-grey-600'>Please wait...</p>
          </div>
        )}

        {wallets?.data && (
          <div className='p-1 py-8'>
            {type === 'bank-transfer' &&
              wallets.data.map((accountData) => (
                <div key={accountData.id} className='mb-9'>
                  <BankTransfer
                    currency={{
                      code: accountData.currency,
                      icon: accountData.currency.icon
                    }}
                    account={{
                      balance: accountData.balance,
                      accounts: accountData?.virtual_account
                    }}
                  />
                </div>
              ))}

            {type === 'direct-debit' && <DirectDebit />}
            {type === 'ussd' && <Ussd />}
          </div>
        )}
      </div>
    </div>
  );
};
