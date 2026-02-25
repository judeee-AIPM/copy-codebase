'use client';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import useSWR from 'swr';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
// import { supportedCurrencies } from '@/constants/currencies';
import countries from '@/constants/countries';
import { useTranslations } from '@/i18n';
import { formatCurrencyWithSymbol } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { Currencies } from '@/types/currency';

import { getRates } from '../../api';

type CurrencyConversionType = {
  sourceCurrency: Currencies;
  destinationCurrency: Currencies;
};

type Rate = {
  origin_currency: string;
  destination_currency: string;
  rate: number;
};

export function ExchangeRatesCard() {
  const t = useTranslations('overview.rate_today');
  const [selectedCurrency, setSelectedCurrency] =
    useState<CurrencyConversionType>({
      sourceCurrency: Currencies.USD,
      destinationCurrency: Currencies.NGN
    });
  const { data: rates } = useSWR(`/rates/`, getRates);

  const uniqueDestinationCurrencies = (r: Rate[]) => [
    ...new Set(r.map((r) => r.destination_currency))
  ];

  const uniqueOriginCurrencies = (r: Rate[]) => [
    ...new Set(r.map((rate) => rate.origin_currency))
  ];

  const uniqueDestination = uniqueDestinationCurrencies(rates?.data || []);
  const uniqueOrigin = uniqueOriginCurrencies(rates?.data || []);

  const baseRate = rates?.data?.find(
    (rate) =>
      rate.origin_currency === selectedCurrency.sourceCurrency &&
      rate.destination_currency === selectedCurrency.destinationCurrency
  );

  const destinationRate = baseRate?.rate * (1 + baseRate?.mark_up / 100);

  return (
    <div className='hidden flex-1 flex-col gap-2 rounded-[12px] border-[0.5px] border-divider-secondary bg-white p-4 !pb-0 md:flex'>
      <div className='flex flex-col items-center justify-between gap-3 sm:flex-row'>
        <h2 className='text-sm text-grey-700'>{t('title')}</h2>
      </div>

      <div className='flex flex-col gap-3'>
        <div className='flex items-center gap-2 text-[20px] text-grey-800'>
          <ExchangeRate
            rate={1}
            unique={uniqueOrigin}
            currency={selectedCurrency.sourceCurrency}
            onCurrencyChange={(currency) =>
              setSelectedCurrency((prev) => ({
                ...prev,
                sourceCurrency: currency
              }))
            }
          />

          <h2>=</h2>
          <ExchangeRate
            rate={destinationRate || 1}
            unique={uniqueDestination}
            currency={selectedCurrency.destinationCurrency}
            onCurrencyChange={(currency) =>
              setSelectedCurrency((prev) => ({
                ...prev,
                destinationCurrency: currency
              }))
            }
          />
        </div>
        <div className=''>
          <p className='text-sm text-grey-400'>
            {selectedCurrency.sourceCurrency}/
            {selectedCurrency.destinationCurrency}
          </p>
        </div>
      </div>
    </div>
  );
}

export const ExchangeRate = ({
  rate,
  currency,
  onCurrencyChange,
  unique
}: {
  rate: number;
  currency: Currencies;
  onCurrencyChange: (currency: Currencies) => void;
  unique: string[];
}) => {
  const [show, setShow] = useState(false);

  return (
    <DropdownMenu open={show} onOpenChange={setShow} modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          size='sm'
          className='px-0 transition-all duration-300 hover:px-2 focus-visible:ring-0'
        >
          <h2 className='text-xl'>
            {formatCurrencyWithSymbol(rate, currency)}
          </h2>
          <ChevronDown className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className='w-auto min-w-40 rounded-lg p-1'
        align='end'
      >
        <DropdownMenuGroup className='flex flex-col gap-1 text-grey-600'>
          {unique.map((listItem, index) => {
            // const Icon = listItem.icon;
            const country = countries?.find((c) => c.code === listItem);
            return (
              <DropdownMenuItem
                key={index}
                onClick={() => onCurrencyChange(listItem as Currencies)}
                className={cn(
                  'flex cursor-pointer items-center gap-3 px-3 py-2',
                  currency === listItem ? 'bg-surface-secondary' : ''
                )}
              >
                <div className='h-5 w-5'>
                  <span className='text-xl'>{country?.icon ?? ''}</span>
                  {/* <Icon width={20} height={20} /> */}
                </div>
                <p className='text-sm text-grey-700'>
                  {listItem as React.ReactNode}
                </p>
              </DropdownMenuItem>
            );
          })}

          <DropdownMenuItem
            asChild
            onClick={() => setShow(false)}
          ></DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
