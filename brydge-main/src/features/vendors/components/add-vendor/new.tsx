'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Country } from 'country-state-city';
import { useRouter, useSearchParams } from 'next/navigation';
// import { first } from 'node_modules/cypress/types/lodash';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import useSWR, { mutate } from 'swr';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { PhoneInput } from '@/components/ui/phone-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
// import { BankInformationFields } from '@/features/payments/send-money/components/steps/payment-method/payment-method';
import { PaymentMethods } from '@/features/payments/types/enums';
// import { CurrencyFlags } from '@/features/payments/utils/currency-flags';
// import {
//   Banks,
//   getCurrencyValidations
// } from '@/features/payments/utils/payment-method';
// import { paymentMethodsData } from '@/features/payments/utils/payout-review';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
// import { Currencies } from '@/types/currency';
import { useBusiness } from '@/store';

import {
  createVendor,
  getBanks,
  getCountries,
  getCurrencies,
  getOperators,
  getPaymentMethods
} from '../../api';
import { createVendorFormSchema, CreateVendorFormValue } from '../../schemas';

export const AddVendorForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const business = useBusiness((state) => state.business);
  const searchParams = useSearchParams();
  const payment = searchParams.get('payment');

  const router = useRouter();
  const t = useTranslations('vendors.add_vendor.form');
  // const tf = useTranslations('vendors.add_vendor.form.fields');
  // const STEPS = [t('vendor_details'), t('account_details')];

  // const STEPS_MOBILE = [t('vendor_details'), t('account_details')];
  const form = useForm<CreateVendorFormValue>({
    resolver: zodResolver(createVendorFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      paymentMethod: PaymentMethods.bank,
      bank_name: '',
      bank_code: '',
      swift_code: '',
      account_number: '',
      street: '',
      city: '',
      state: '',
      zip_code: '',
      mobile_money_operator: '',
      mobile_number: '',
      account_name: '',
      iban: '',
      country: ''
    }
  });

  const [country, paymentMethod, bankName, currency] = form.watch([
    'country',
    'paymentMethod',
    'bank_name',
    'currency'
  ]);

  const { data: countries } = useSWR(
    `/payment-methods/payment-countries`,
    getCountries
  );
  const { data: paymentMethods } = useSWR(
    country ? `payment-methods/country/${country}` : null,
    () => getPaymentMethods(country)
  );
  const { data: banks } = useSWR(
    country ? `payment-methods/banks/${country}` : null,
    () => getBanks(country)
  );
  const { data: operators } = useSWR(
    country ? `payment-methods/mobile-money-operators/${country}` : null,
    () => getOperators(country)
  );
  const { data: currencies } = useSWR(
    bankName ? `payment-methods/banks/currencies/${bankName}` : null,
    () => getCurrencies(bankName)
  );

  // Auto-select the first available currency for the selected bank if none chosen yet
  useEffect(() => {
    const current = form.getValues('currency');
    const first = currencies?.data?.[0]?.id;
    if (bankName && first && !current) {
      form.setValue('currency', first, {
        shouldDirty: true,
        shouldValidate: true
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bankName, currencies]);

  function generateCreateVendorPayload(form: CreateVendorFormValue) {
    const country = countries.data?.find((c) => c.id === form.country);

    const common = {
      email: form.email,
      business_id: business?.id,
      vendor_address: {
        street: form.street,
        city: form.city,
        state: form.state,
        zip_code: form.zip_code,
        country: country?.iso_code
      }
    };

    let base: any;
    if (form.vendor_type === 'individual') {
      base = {
        ...common,
        first_name: form.first_name,
        last_name: form.last_name
      };
    } else {
      base = {
        ...common,
        // API expects business_name for corporate vendors
        business_name: (form as any).name
      };
    }

    if (form.paymentMethod === 'bank') {
      // Map selected IDs to display values for payload enrichment
      const selectedBank = banks?.data?.find((b) => b.id === form.bank_name);
      const selectedCurrency = currencies?.data?.find(
        (c) => c.id === form.currency
      );

      const countryObj = countries.data?.find((c) => c.id === form.country);
      const countryCurrency =
        countryObj?.local_currency || countryObj?.currency;

      return {
        ...base,
        bank_details: {
          currency_id: form.currency || undefined,
          account_name: form.account_name,
          account_number: form.account_number,
          iban: form.iban
        },
        // Include custom_bank_details for bank flow so payments can infer currency when bank_details currency_id is null later
        custom_bank_details: {
          bank_name: selectedBank?.bank_name ?? '',
          bank_code: form.bank_code || undefined,
          swift_code: form.swift_code || undefined,
          currency: selectedCurrency?.currency ?? countryCurrency ?? undefined
        }
      };
    } else if (form.paymentMethod === 'mobile_money') {
      return {
        ...base,
        mobile_money_details: {
          operator_id: form.mobile_money_operator,
          account_name: form.account_name,
          mobile_number: form.mobile_number
        },
        bank_details: null
      };
    } else {
      throw new Error('Invalid payment method');
    }
  }

  async function addVendor(data: CreateVendorFormValue) {
    try {
      setIsLoading(true);
      const body = generateCreateVendorPayload(data);
      await createVendor(body);
      mutate(`/vendors/business/${business.id}`);
      toast.success(t('toast.add_vendor_success'));
      if (payment) {
        router.push('/payments/send-money');
      } else {
        router.push('/vendors');
      }
    } catch (error) {
      toast.error(error.message);
      // logger({ error });
    } finally {
      setIsLoading(false);
    }
  }

  // const mobileMoneyCurrencies = [
  //   Currencies.KES,
  //   Currencies.UGX,
  //   Currencies.GHS
  // ];

  // const isMobileMoney = paymentMethod === PaymentMethods.mobile_money;
  // const isBank = paymentMethod === PaymentMethods.bank;

  // const currency = countries?.data?.find((curr) => curr.id === country)
  // const requiredFields = getCurrencyValidations(currency?.local_currency);

  return (
    <div className='mx-auto w-full sm:w-2/3 sm:py-12 md:w-1/2 xl:w-1/3'>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(addVendor)}
          className='w-full space-y-6 pb-10'
        >
          <h1 className='text-lg font-semibold capitalize text-grey-800 md:text-2xl'>
            {t('vendor_details')}
          </h1>
          <div className='space-y-6'>
            <FormField
              control={form.control}
              name='country'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('fields.country.label')}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className='bg-white'>
                        <SelectValue
                          placeholder={t('fields.country.placeholder')}
                        />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {countries?.data.length > 0 &&
                        countries?.data?.map((item) => {
                          const cou = Country.getCountryByCode(item?.iso_code);
                          return (
                            <SelectItem key={item.id} value={item.id}>
                              <div className='flex flex-row items-center gap-4 py-1'>
                                <div className='flex items-center gap-2 text-left'>
                                  <p className='text-base font-medium'>
                                    {cou?.flag}
                                  </p>
                                  <p className='text-xs font-normal text-grey-500'>
                                    {cou?.name + ' ' + cou?.isoCode}
                                  </p>
                                </div>
                              </div>
                            </SelectItem>
                          );
                        })}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='flex items-center gap-6'>
              <InputField<CreateVendorFormValue>
                control={form.control}
                label={t('fields.first_name.label')}
                placeholder={t('fields.first_name.placeholder')}
                name={'first_name'}
                className='bg-white'
                disabled={false}
              />
              <InputField<CreateVendorFormValue>
                control={form.control}
                label={t('fields.last_name.label')}
                placeholder={t('fields.last_name.placeholder')}
                name={'last_name'}
                className='bg-white'
                disabled={false}
              />
            </div>
            <InputField<CreateVendorFormValue>
              control={form.control}
              label={t('fields.email.label')}
              placeholder={t('fields.email.placeholder')}
              name={'email'}
              type='email'
              className='bg-white'
              disabled={false}
            />
            <InputField<CreateVendorFormValue>
              control={form.control}
              label={t('fields.street.label')}
              placeholder={t('fields.street.placeholder')}
              name={'street'}
              type='text'
              className='bg-white'
              disabled={false}
            />
            <InputField<CreateVendorFormValue>
              control={form.control}
              label={t('fields.city.label')}
              placeholder={t('fields.city.placeholder')}
              name={'city'}
              type='text'
              className='bg-white'
              disabled={false}
            />
            <InputField<CreateVendorFormValue>
              control={form.control}
              label={t('fields.state.label')}
              placeholder={t('fields.state.placeholder')}
              name={'state'}
              type='text'
              className='bg-white'
              disabled={false}
            />
            <InputField<CreateVendorFormValue>
              control={form.control}
              label={t('fields.zip_code.label')}
              placeholder={t('fields.zip_code.placeholder')}
              name={'zip_code'}
              type='text'
              className='bg-white'
              disabled={false}
            />
            {paymentMethods?.data?.length > 1 ? (
              <FormField
                control={form.control}
                name='paymentMethod'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('fields.payment_method.label')}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className='bg-white'>
                          <SelectValue
                            placeholder={t('fields.payment_method.placeholder')}
                          />
                        </SelectTrigger>
                      </FormControl>

                      <SelectContent>
                        {paymentMethods.data.map((item) => (
                          <SelectItem key={item.id} value={item.payment_method}>
                            {item.payment_method}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : null}

            {/* {country && country !== Currencies.NGN ? (
              requiredFields && requiredFields.length ? (             
              <BankInformationFields
                requiredFields={requiredFields}
                form={form}
                paymentMethod={paymentMethod}
                t={tf}
              />
            ) : null
            ) : paymentMethod === PaymentMethods.bank ? (
            <FormField
              control={form.control}
              name='bankName'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('fields.bank_name.label')}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className='bg-white'>
                        <SelectValue
                          placeholder={t(
                            'fields.bank_name.select_placeholder'
                          )}
                        />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {Banks.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />
            ) : null}

            {isMobileMoney && country ? (
              <FormField
                control={form.control}
                name={'accountNumber'}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm font-semibold'>
                      {t('fields.momo_receiver.label')}
                    </FormLabel>

                    <FormControl>
                      <PhoneInput
                        {...field}
                        placeholder='9058387631'
                        disabled={false}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ) : country &&
              (mobileMoneyCurrencies.includes(country as Currencies) ||
                country === Currencies.NGN) ? (
              <InputField<CreateVendorFormValue>
                control={form.control}
                label={t('fields.account_number.label')}
                name='accountNumber'
                placeholder={t('fields.account_number.placeholder')}
                disabled={false}
                className='bg-white'
              />
            ) : null} */}

            {paymentMethods?.data?.length > 0 &&
              (paymentMethod === 'bank' ? (
                <>
                  <FormField
                    control={form.control}
                    name='bank_name'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('fields.bank_name.label')}</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className='bg-white'>
                              <SelectValue
                                placeholder={t(
                                  'fields.bank_name.select_placeholder'
                                )}
                              />
                            </SelectTrigger>
                          </FormControl>

                          <SelectContent>
                            {banks?.data?.map((item) => (
                              <SelectItem key={item.id} value={item.id}>
                                {item.bank_name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  {bankName && (
                    <FormField
                      control={form.control}
                      name='currency'
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t('fields.currency.label')}</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className='bg-white'>
                                <SelectValue
                                  placeholder={t('fields.currency.placeholder')}
                                />
                              </SelectTrigger>
                            </FormControl>

                            <SelectContent>
                              {currencies?.data?.map((item) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.currency}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                  {currency && (
                    <>
                      <InputField<CreateVendorFormValue>
                        control={form.control}
                        label='Bank Code'
                        name='bank_code'
                        placeholder='Bank Code'
                        disabled={false}
                        className='bg-white'
                      />
                      <InputField<CreateVendorFormValue>
                        control={form.control}
                        label={t('fields.swift_code.label')}
                        name='swift_code'
                        placeholder={t('fields.swift_code.placeholder')}
                        disabled={false}
                        className='bg-white'
                      />
                      <InputField<CreateVendorFormValue>
                        control={form.control}
                        label={t('fields.account_number.label')}
                        name='account_number'
                        placeholder={t('fields.account_number.placeholder')}
                        disabled={false}
                        className='bg-white'
                      />
                      <InputField<CreateVendorFormValue>
                        control={form.control}
                        label={t('fields.account_name.label')}
                        name='account_name'
                        placeholder={t('fields.account_name.placeholder')}
                        disabled={false}
                        className='bg-white'
                      />
                      <InputField<CreateVendorFormValue>
                        control={form.control}
                        label={t('fields.iban.label')}
                        name='iban'
                        placeholder={t('fields.iban.placeholder')}
                        disabled={false}
                        className='bg-white'
                      />
                    </>
                  )}
                </>
              ) : (
                <>
                  <FormField
                    control={form.control}
                    name='mobile_money_operator'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          {t('fields.mobile_money_operator.label')}
                        </FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className='bg-white'>
                              <SelectValue
                                placeholder={t(
                                  'fields.mobile_money_operator.placeholder'
                                )}
                              />
                            </SelectTrigger>
                          </FormControl>

                          <SelectContent>
                            {operators?.data?.map((item) => (
                              <SelectItem key={item.id} value={item.id}>
                                {item.network}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>

                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={'mobile_number'}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-sm font-semibold'>
                          {t('fields.momo_receiver.label')}
                        </FormLabel>

                        <FormControl>
                          <PhoneInput
                            {...field}
                            placeholder='9058387631'
                            disabled={false}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <InputField<CreateVendorFormValue>
                    control={form.control}
                    label={t('fields.account_name.label')}
                    name='account_name'
                    placeholder={t('fields.account_name.placeholder')}
                    disabled={false}
                    className='bg-white'
                  />
                </>
              ))}
          </div>
          <div className='flex justify-between gap-3 max-md:flex-col-reverse md:items-center'>
            <Button
              onClick={() => {
                router.back();
              }}
              variant='outline'
              className='w-full'
            >
              {t('button.back')}
            </Button>
            <Button
              type='submit'
              loading={isLoading}
              className='w-full'
              disabled={!form.formState.isValid}
            >
              {t('button.add_vendor')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};
