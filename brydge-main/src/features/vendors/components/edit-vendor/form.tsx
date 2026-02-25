'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import useSWR from 'swr';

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
// import { supportedCurrencies } from '@/constants/currencies';
// import { BankInformationFields } from '@/features/payments/send-money/components/steps/payment-method/payment-method';
import { PaymentMethods } from '@/features/payments/types/enums';
import { CurrencyFlags } from '@/features/payments/utils/currency-flags';
// import {
//   Banks,
//   getCurrencyValidations
// } from '@/features/payments/utils/payment-method';
// import { paymentMethodsData } from '@/features/payments/utils/payout-review';
import { useTranslations } from '@/i18n';

import {
  getBanks,
  getCountries,
  getCurrencies,
  getOperators,
  getPaymentMethods,
  updateVendor
  // getVendor
} from '../../api';
import { createVendorFormSchema, CreateVendorFormValue } from '../../schemas';
import { Vendor } from '../../types';

// import {
//   logger
//   // sleep
// } from '@/lib/utils';

// import { Currencies } from '@/types/currency';

export const EditVendorForm = ({
  vendor,
  onClose
}: {
  vendor: Vendor;
  onClose: VoidFunction;
}) => {
  const [isLoading, setIsLoading] = useState(false);

  const t = useTranslations('vendors.add_vendor.form');
  // const tf = useTranslations('vendors.add_vendor.form.fields');

  // const { data } = useSWR(vendor.id ? `/vendors/${vendor.id}` : null, () =>
  //   getVendor(vendor.id)
  // );

  const formDefaultValues = {
    name: vendor.name,
    email: vendor.email,
    sortCode: vendor.sortCode ?? '',
    swiftCode: vendor.swiftCode ?? '',
    bank_name: vendor.bankName,
    account_number: vendor.accountNumber,
    mobile_money_operator: '',
    mobile_number: '',
    account_name: '',
    bank_branch: '',
    bankCode: vendor.bankCode ?? '',
    currency: vendor.currency,
    mobileMoneyCode: vendor.mobileMoneyCode ?? '',
    bankAddress: vendor.bankAddress ?? '',
    ifscCode: vendor?.ifscCode ?? '',
    routingNumber: vendor?.routingNumber ?? '',
    bicCode: vendor?.bicCode ?? '',
    country: '',
    bank_address: '',
    paymentMethod:
      vendor.paymentMethod === 'bank'
        ? PaymentMethods.bank
        : PaymentMethods.mobile_money
  };

  const form = useForm<CreateVendorFormValue>({
    resolver: zodResolver(createVendorFormSchema(t)),
    mode: 'onTouched',
    defaultValues: formDefaultValues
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
  const selectedCountry = countries?.data?.find((c) => c.id === country);
  const isNigeria = selectedCountry?.iso_code === 'NG';

  // async function editVendor() {
  //   try {
  //     setIsLoading(true);
  //     await sleep(3000);
  //   } catch (error) {
  //     logger({ error });
  //   } finally {
  //     toast.success(t('toast.edit_vendor_success'));
  //     onClose();
  //     setIsLoading(false);
  //   }
  // }
  async function handleEditVendor(values: CreateVendorFormValue) {
    try {
      setIsLoading(true);
      await updateVendor(vendor.id, values);
      toast.success(t('toast.edit_vendor_success'));
      onClose();
    } catch (error: any) {
      // logger({ error });
      toast.error(error?.message || 'Failed to update vendor');
    } finally {
      setIsLoading(false);
    }
  }

  // useEffect(() => {
  //   if (data?.data) {
  //     form.reset({
  //       id: data.data.id ?? '',
  //       name: data.data.name ?? '',
  //       email: data.data.email ?? '',
  //       mobile_number: data.data.mobile_number ?? '',

  //   bank_name: data.data.bank_name ?? '',
  //   account_number: data.data.account_number ?? '',
  //   mobile_money_operator: data.data.mobile_money_operator ?? '',
  //   account_name: data.data.account_name ?? '',
  //   bank_branch: data.data.bank_branch ?? '',
  //   currency: data.data.currency ?? '',
  //   country: data.data.country ?? '',
  //   bank_address: data.data.bank_address ?? '',
  //   paymentMethod:
  //     data.data.mobile_number === 'bank'
  //       ? PaymentMethods.bank
  //       : PaymentMethods.mobile_money
  //     });
  //   }
  // }, [data?.data, form]);

  // const mobileMoneyCurrencies = [
  //   Currencies.KES,
  //   Currencies.UGX,
  //   Currencies.GHS
  // ];

  // const isMobileMoney = paymentMethod === PaymentMethods.mobile_money;

  // const requiredFields = getCurrencyValidations(currency);

  return (
    <div className='mx-auto w-full sm:w-2/3 sm:py-12 md:w-1/2 xl:w-1/3'>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleEditVendor)}
          className='w-full space-y-6 pb-10'
        >
          <h1 className='text-lg font-semibold text-grey-800 md:text-2xl'>
            {t('vendor_details')}
          </h1>
          <div className='space-y-6'>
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
            <InputField<CreateVendorFormValue>
              control={form.control}
              label={t('fields.email.label')}
              placeholder={t('fields.email.placeholder')}
              name={'email'}
              type='email'
              className='bg-white'
              disabled={true}
            />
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
                          const Icon = CurrencyFlags[item?.local_currency];

                          return (
                            <SelectItem key={item.id} value={item.id}>
                              <div className='flex flex-row items-center gap-4 py-1'>
                                <div className='flex items-center gap-2'>
                                  {Icon && <Icon width={20} height={16} />}
                                  <p className='text-sm text-grey-700'>
                                    {item.local_currency}
                                  </p>
                                </div>
                                <p className='text-sm text-grey-700'>
                                  {item.name}
                                </p>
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
                        label={t('fields.account_number.label')}
                        name='account_number'
                        placeholder={t('fields.account_number.placeholder')}
                        disabled={false}
                        className='bg-white'
                        inputMode={isNigeria ? 'numeric' : undefined}
                        pattern={isNigeria ? '\\d{10}' : undefined}
                        minLength={isNigeria ? 10 : undefined}
                        maxLength={isNigeria ? 10 : undefined}
                        onInput={
                          isNigeria
                            ? (e) => {
                                const target =
                                  e.currentTarget as HTMLInputElement;
                                const sanitized = target.value
                                  .replace(/\D/g, '')
                                  .slice(0, 10);
                                if (target.value !== sanitized) {
                                  target.value = sanitized;
                                }
                              }
                            : undefined
                        }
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
            <Button onClick={onClose} variant='outline' className='w-full'>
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
