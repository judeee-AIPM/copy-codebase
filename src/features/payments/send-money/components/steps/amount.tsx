import { zodResolver } from '@hookform/resolvers/zod';
import { TooltipArrow } from '@radix-ui/react-tooltip';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import useSWR from 'swr';

import CheckFilled from '@/assets/icons/check-filled-brand-dark.svg';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';
import countries from '@/constants/countries';
import { getBusinessWallets } from '@/features/payments/api';
import { getRate } from '@/features/payments/api/payments';
import { useTranslations } from '@/i18n';
import { formatCurrencyWithSymbol, getCurrencySymbol } from '@/lib/currency';
import { debounce, koboToNaira } from '@/lib/utils';
import { useBusiness } from '@/store';
import { StepProps } from '@/types';
import { Currencies } from '@/types/currency';

import { AmountFormValue } from '../../../schemas';
import { amountFormSchema } from '../../../schemas/send-money.schema';

import CurrencySwitchSelector from './currency-switch-selector';

export default function Amount({ onPrevious, onNext, initialData }: StepProps) {
  const t = useTranslations('payments.send-money.steps.amount');
  const { paymentMethod } = initialData;
  const defaultValues: Partial<AmountFormValue> = {
    ...(initialData?.amount ?? {
      totalAmount: 0,
      fee: 0
    })
  };

  const business = useBusiness((state) => state.business);

  const { data: wallets } = useSWR(
    business?.id ? `/wallets/business/${business.id}` : null,
    () => getBusinessWallets(business.id)
  );

  const [selectedWallet, setSelectedWallet] = useState<any>({});
  const [quote, setQuote] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  const form = useForm<AmountFormValue>({
    resolver: zodResolver(amountFormSchema),
    mode: 'onTouched',
    defaultValues: {
      ...defaultValues,
      quote: {},
      wallet: {},
      destinationAmount: 0
    }
  });

  const [sourceAmount] = form.watch(['sourceAmount']);

  const destinationCurrency =
    paymentMethod?.currency || paymentMethod?.local_currency;

  const isSameCurrency = selectedWallet?.currency === destinationCurrency;

  const hasOnlyOneWallet = wallets?.data?.length === 1;

  const shouldShowSend = !isSameCurrency || !hasOnlyOneWallet;
  const shouldShowWalletSelection = !hasOnlyOneWallet;

  async function handleNext(data: AmountFormValue) {
    if (koboToNaira(selectedWallet?.balance) < data.totalAmount) {
      toast.error('insufficient balance');
      return;
    }
    onNext({ amount: data });
  }

  const curr = countries?.find((c) => c.code === selectedWallet?.currency);
  const destCurr = countries?.find((c) => c.code === destinationCurrency);

  useEffect(() => {
    const firstWallet = wallets?.data?.[0];
    if (firstWallet && !selectedWallet?.id) {
      setSelectedWallet(firstWallet);
      form.setValue('wallet', firstWallet, { shouldDirty: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wallets]);

  useEffect(() => {
    if (wallets) {
      const wallet = wallets?.data?.find(
        (x) => x?.currency === destinationCurrency
      );
      if (wallet) {
        setSelectedWallet(wallet);
      }
    }
  }, [wallets, destinationCurrency]);

  const getQuote = async () => {
    try {
      setIsLoading(true);
      const body: any = {
        source_currency: selectedWallet?.currency,
        amount: sourceAmount,
        vendor_id: initialData.vendorDetails.vendor.id
      };
      if (destinationCurrency) {
        body.destination_currency = destinationCurrency;
      }
      const res = await getRate(body);
      setQuote(res.data);
      form.setValue('quote', res.data);
      form.setValue('wallet', selectedWallet);
    } catch {
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedQuote = debounce(getQuote, 500);

  useEffect(() => {
    if (sourceAmount > 0 && selectedWallet?.currency) {
      if (quote && selectedWallet?.currency === destinationCurrency) {
        return;
      }
      debouncedQuote();
    }
  }, [sourceAmount, selectedWallet]);

  function calculateFee(amount, fee) {
    if (!fee || !fee.is_active) return 0;
    let value = 0;
    if (fee.rate_type === 'percent') {
      value = (fee.fee_rate / 10000) * amount;
    } else if (fee.rate_type === 'fixed') {
      value = koboToNaira(fee.fee_rate);
    } else {
      return 0;
    }

    if (
      fee.fee_cap &&
      typeof koboToNaira(fee.fee_cap) === 'number' &&
      value > koboToNaira(fee.fee_cap)
    ) {
      value = koboToNaira(fee.fee_cap);
    }

    return value;
  }

  function calculateApplicableFee(amount, fees) {
    const feeConfig = fees.find(
      (f) => f.is_active && f.direction === 'pay-out'
    );
    if (!feeConfig) return 0;

    let fee = 0;
    if (feeConfig.rate_type === 'percent') {
      fee = (feeConfig.fee_rate / 10000) * amount;
    } else if (feeConfig.rate_type === 'fixed') {
      fee = feeConfig.fee_rate;
    }

    if (feeConfig.fee_cap && fee > feeConfig.fee_cap) {
      fee = feeConfig.fee_cap;
    }

    return Math.round(fee);
  }

  useEffect(() => {
    if (sourceAmount && !isSameCurrency && quote) {
      const total = quote?.rate?.rate
        ? sourceAmount / quote?.rate?.rate +
          koboToNaira(
            calculateApplicableFee(
              sourceAmount / quote?.rate?.rate,
              quote?.fees || []
            )
          )
        : sourceAmount +
          koboToNaira(calculateApplicableFee(sourceAmount, quote?.fees || []));
      form.setValue('totalAmount', total);
      form.setValue(
        'destinationAmount',
        Number(
          quote?.rate?.rate
            ? sourceAmount / calculateTotalRate(quote?.rate)
            : sourceAmount
        )
      );
    } else if (sourceAmount) {
      const total = quote?.rate?.rate
        ? sourceAmount / quote?.rate?.rate +
          koboToNaira(
            calculateApplicableFee(
              sourceAmount / quote?.rate?.rate,
              quote?.fees || []
            )
          )
        : sourceAmount +
          koboToNaira(calculateApplicableFee(sourceAmount, quote?.fees || []));
      form.setValue('totalAmount', total);
      form.setValue(
        'destinationAmount',
        Number(
          quote?.rate?.rate ? sourceAmount / quote?.rate?.rate : sourceAmount
        )
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceAmount, quote, isLoading, isSameCurrency]);

  function calculateTotalRate(rate) {
    if (!rate?.is_active) {
      toast.error('Rate is inactive');
      return;
    }

    if (rate?.rate < 0 || rate?.mark_up < 0) {
      toast.error('Rate or MarkUp cannot be negative');
      return;
    }

    switch (rate?.mark_up_type) {
      case 'percent':
        return rate?.rate * (1 + rate?.mark_up / 100);
      case 'fixed':
        return rate?.rate + rate?.mark_up;
      default:
        toast.error(`Unsupported markup type: ${rate?.mark_up_type}`);
        return;
    }
  }

  return (
    <Form {...form}>
      <form
        ref={formRef}
        onSubmit={form.handleSubmit(handleNext)}
        className='max-md:px-4 md:space-y-8'
      >
        <h1 className='text-2xl font-semibold tracking-tighter text-grey-800 max-md:hidden lg:text-[28px]'>
          {t('title')}
        </h1>
        <div className='space-y-6'>
          <InputField<AmountFormValue>
            control={form.control}
            label={t('form.source_amount.label')}
            name='sourceAmount'
            placeholder='0.00'
            disabled={false}
            type='number'
            className='bg-white capitalize'
            startIcon={
              <p className='text-sm font-medium text-grey-800'>
                {getCurrencySymbol(destinationCurrency)}
              </p>
            }
            endIcon={
              <div className='flex h-full items-center gap-2 border-l border-divider-tertiary pl-3 pr-2'>
                <div className='text-xl'>{destCurr?.icon}</div>
                <p className='text-sm font-medium text-grey-600'>
                  {destinationCurrency}
                </p>
              </div>
            }
            {...form.register('sourceAmount', {
              onChange: (e) => {
                const value = Number(e.target.value) ?? 0;
                form.setValue('sourceAmount', value);
              }
            })}
          />

          <div className='space-y-2'>
            {shouldShowSend && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>
                      <InputField<AmountFormValue>
                        control={form.control}
                        label={t('form.destination_amount.label')}
                        name='destinationAmount'
                        placeholder='0.00'
                        disabled={true}
                        type='number'
                        className='bg-white capitalize'
                        startIcon={
                          <p className='text-sm font-medium text-grey-800'>
                            {selectedWallet?.currency &&
                              getCurrencySymbol(
                                Currencies[selectedWallet?.currency]
                              )}
                          </p>
                        }
                        endIcon={
                          <div className='flex h-full items-center gap-2 border-l border-divider-tertiary pl-3 pr-2'>
                            <div className='text-xl'>{curr?.icon}</div>
                            {shouldShowWalletSelection ? (
                              <CurrencySwitchSelector
                                currentWallet={selectedWallet}
                                wallets={wallets?.data ?? []}
                                title={
                                  selectedWallet?.currency ?? 'Select Wallet'
                                }
                                setAccounts={setSelectedWallet}
                              />
                            ) : (
                              <p className='text-sm font-medium text-grey-600'>
                                {selectedWallet?.currency}
                              </p>
                            )}
                          </div>
                        }
                      />
                    </div>
                  </TooltipTrigger>
                  {!selectedWallet ? (
                    <TooltipContent className='rounded-lg bg-white p-2.5 shadow-[-2px_3px_16px_rgba(0,_0,_0,_0.08)]'>
                      <p className='text-sm font-medium text-grey-800'>
                        Select wallet
                      </p>
                      <TooltipArrow className='fill-white' />
                    </TooltipContent>
                  ) : null}
                </Tooltip>
              </TooltipProvider>
            )}

            <div className='space-y-2 rounded-lg max-xs:bg-[#F0F0F0] max-xs:p-3'>
              {quote?.rate && !isSameCurrency && (
                <div className='flex items-center justify-between'>
                  <p className='text-xs text-grey-600'>{t('rate')}</p>
                  <p className='text-xs text-grey-600'>
                    1 {selectedWallet?.currency} ={' '}
                    {`${calculateTotalRate(quote?.rate)} ${destinationCurrency}`}
                  </p>
                </div>
              )}

              {quote?.fees &&
                quote.fees?.map((fee) => (
                  <div
                    key={fee.id}
                    className='flex items-center justify-between'
                  >
                    <p className='text-xs text-grey-600'>{fee.fee_title}</p>
                    <p className='text-xs text-grey-600'>
                      {formatCurrencyWithSymbol(
                        calculateFee(
                          quote?.rate?.rate
                            ? sourceAmount / quote?.rate?.rate
                            : sourceAmount,
                          fee
                        ),
                        Currencies[selectedWallet?.currency]
                      )}
                    </p>
                  </div>
                ))}
              {quote ? (
                <div className='flex items-center justify-between'>
                  <p className='text-sm font-medium text-grey-800'>
                    {t('your_total')}
                  </p>
                  <p className='text-sm font-medium text-grey-800'>
                    {selectedWallet?.currency &&
                      sourceAmount > 0 &&
                      formatCurrencyWithSymbol(
                        quote?.rate?.rate
                          ? sourceAmount / calculateTotalRate(quote?.rate) +
                              koboToNaira(
                                calculateApplicableFee(
                                  sourceAmount /
                                    calculateTotalRate(quote?.rate),
                                  quote?.fees || []
                                )
                              )
                          : sourceAmount +
                              koboToNaira(
                                calculateApplicableFee(
                                  sourceAmount,
                                  quote?.fees || []
                                )
                              ),
                        Currencies[selectedWallet?.currency]
                      )}
                  </p>
                </div>
              ) : null}
            </div>
          </div>

          {selectedWallet?.currency && (
            <div className=''>
              <p className='text-sm font-medium capitalize'>{t('send_from')}</p>

              <div className='mt-2 rounded-xl border border-divider-primary bg-white p-3 max-md:!border-brand-hover max-md:bg-surface-navigation max-md:px-4 md:rounded-lg'>
                <div className='items-center justify-between max-md:flex'>
                  <div>
                    <p className='text-base font-medium max-md:mb-2 md:mb-[2px] md:text-sm'>
                      Brydge {selectedWallet?.currency} wallet
                    </p>
                    <p className='text-sm font-normal text-grey-600 max-md:font-medium md:text-xs'>
                      {formatCurrencyWithSymbol(
                        koboToNaira(selectedWallet?.balance) ?? 0,
                        Currencies[selectedWallet?.currency]
                      )}
                    </p>
                  </div>
                  <div className='md:hidden'>
                    <CheckFilled />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className='mt-4 flex items-center justify-between gap-3 max-sm:flex-col-reverse'>
            <Button variant='outline' className='w-full' onClick={onPrevious}>
              {t('button.back')}
            </Button>
            <Button
              disabled={
                !form.formState.isValid ||
                (quote?.rate && !quote?.rate?.is_active) ||
                !selectedWallet?.currency
              }
              className='w-full'
              type='submit'
            >
              {t('button.next')}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
