'use client';

import { Country } from 'country-state-city';
import { ArrowLeft, Info } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { useFormContext, Controller } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MultiSelect } from '@/components/ui/multi-select';
import { SelectOption } from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';

const tooltipClass =
  'max-w-[320px] rounded-md border border-divider-secondary bg-white p-3 text-xs leading-snug text-grey-700 shadow-lg';

interface PricingTermsStepProps {
  onNext: () => void;
  onBack: () => void;
  previousStepLabel?: string;
}

const PRICING_TERMS = [
  { label: 'Ex works (EXW)', value: 'EXW' },
  { label: 'Free On Board (FOB)', value: 'FOB' },
  { label: 'Cost and Freight (CFR)', value: 'CFR' },
  { label: 'Cost, Insurance and Freight (CIF)', value: 'CIF' }
];

export function PricingTermsStep({
  onNext,
  onBack,
  previousStepLabel
}: PricingTermsStepProps) {
  const { control, watch, setValue } = useFormContext();
  const selectedTerms = watch('pricingTerms.pricing_terms') || [];

  const initial = watch('pricingTerms.initial_payment_percent');

  // Compute final payment whenever initial changes
  useEffect(() => {
    if (initial === undefined || initial === null || initial === '') {
      setValue('pricingTerms.final_payment_percent', undefined as any, {
        shouldValidate: true
      });
      return;
    }
    const n = Number(initial);
    if (Number.isFinite(n)) {
      const clamped = Math.min(100, Math.max(0, n));
      const final = 100 - clamped;
      setValue('pricingTerms.initial_payment_percent', clamped as any, {
        shouldValidate: true
      });
      setValue('pricingTerms.final_payment_percent', final as any, {
        shouldValidate: true
      });
    }
  }, [initial, setValue]);

  // Build currency options from all countries (unique currency codes)
  const currencyOptions = useMemo(() => {
    const all = Country.getAllCountries();
    const seen = new Set<string>();
    const list: { label: React.ReactNode; value: string }[] = [];
    for (const c of all) {
      const code = c.currency;
      if (!code || seen.has(code)) continue;
      seen.add(code);
      list.push({
        label: (
          <div className='flex items-center gap-2'>
            <span className='text-base'>{c.flag}</span>
            <span className='text-xs sm:text-sm'>
              {code} - {c.name}
            </span>
          </div>
        ),
        value: code
      });
    }
    return list.sort((a, b) => String(a.value).localeCompare(String(b.value)));
  }, []);

  return (
    <TooltipProvider>
      <div className='space-y-4 sm:space-y-6'>
        <div className='flex flex-col gap-1'>
          <h4 className='text-2xl font-[600] capitalize text-grey-800 sm:text-3xl'>
            Pricing terms
          </h4>
          <p className='text-xs text-grey-400 sm:text-sm'>Incoterms required</p>
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Pricing Term
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Pricing term help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Please select the pricing term applicable to this request. This
                defines the structure of the quote you are requesting.
              </TooltipContent>
            </Tooltip>
          </div>
          <MultiSelect
            options={PRICING_TERMS}
            value={selectedTerms}
            onChange={(values) =>
              setValue('pricingTerms.pricing_terms', values)
            }
            placeholder='Select terms'
            maxCount={2}
            header={() => null}
          />
          {selectedTerms?.length ? (
            <div className='mt-2 flex flex-wrap gap-2'>
              {selectedTerms.map((val: string) => {
                const term = PRICING_TERMS.find((t) => t.value === val);
                return (
                  <span
                    key={val}
                    className='inline-flex items-center gap-1 rounded-full border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700'
                  >
                    {term?.label || val}
                    <button
                      type='button'
                      className='ml-1 text-gray-400 hover:text-gray-600'
                      onClick={() =>
                        setValue(
                          'pricingTerms.pricing_terms',
                          selectedTerms.filter((v: string) => v !== val)
                        )
                      }
                    >
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
          ) : null}
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Preferred currency
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Preferred currency help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Please select your preferred currency for this transaction
                (e.g., NGN, USD, GBP) to ensure all quotes are compared
                accurately.
              </TooltipContent>
            </Tooltip>
          </div>
          <Controller
            control={control}
            name='pricingTerms.preferred_currency'
            render={({ field }) => (
              <SelectOption
                className='h-10 truncate bg-white px-4 py-2'
                canSearch
                showDropdownIcon={!!currencyOptions.length}
                options={currencyOptions}
                onChange={field.onChange}
                value={field.value || ''}
                placeholder='Select currency'
              />
            )}
          />
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Payment terms requested
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Payment terms help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Please request the payment term you would love to use. This
                describes the overall agreement on how funds will be
                transferred.
              </TooltipContent>
            </Tooltip>
          </div>
          <Controller
            control={control}
            name='pricingTerms.payment_terms'
            render={({ field }) => (
              <Input
                {...field}
                value={field.value || ''}
                placeholder='e.g., 50% advance, 50% on delivery'
                className='h-10 bg-white sm:h-auto'
              />
            )}
          />
        </div>

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Initial payment%
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Initial payment help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Enter the first payment you would like to make. This is
                  typically the upfront or deposit percentage required to start
                  the order.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='pricingTerms.initial_payment_percent'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value ?? ''}
                  type='number'
                  min='0'
                  max='100'
                  placeholder=''
                  className='h-10 bg-white sm:h-auto'
                  onChange={(e) => {
                    const v = e.target.value;
                    field.onChange(v === '' ? undefined : Number(v));
                  }}
                />
              )}
            />
          </div>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Final payment%
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Final payment help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Specify the final payment you would like to make. This is
                  usually the balance paid upon successful delivery or
                  inspection of the goods.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='pricingTerms.final_payment_percent'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value ?? ''}
                  type='number'
                  min='0'
                  max='100'
                  placeholder=''
                  className='h-10 bg-gray-100 sm:h-auto'
                  disabled
                />
              )}
            />
          </div>
        </div>

        <div className='flex flex-col gap-3 pt-4 sm:flex-row sm:pt-6'>
          <Button
            variant='outline'
            className='h-10 flex-1 bg-transparent text-sm sm:h-auto sm:text-base'
            onClick={onBack}
            type='button'
          >
            <span className='flex items-center justify-center gap-2'>
              <ArrowLeft size={12} />
              {previousStepLabel || 'Back'}
            </span>
          </Button>
          <Button
            onClick={onNext}
            type='button'
            className='h-10 flex-1 bg-green-600 text-sm text-white hover:bg-green-700 sm:h-auto sm:text-base'
          >
            Continue
          </Button>
        </div>
      </div>
    </TooltipProvider>
  );
}
