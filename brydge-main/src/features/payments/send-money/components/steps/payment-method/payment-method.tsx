import { zodResolver } from '@hookform/resolvers/zod';
// import { da } from 'date-fns/locale';
import { Fragment, useEffect, useMemo, useRef, useTransition } from 'react';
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
// import { PhoneInput } from '@/components/ui/phone-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
// import { supportedCurrencies } from '@/constants/currencies';
import { getVendor } from '@/features/payments/api';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { StepProps } from '@/types';

import { PaymentMethodFormValue } from '../../../../schemas';
import { paymentMethodSchema } from '../../../../schemas/send-money.schema';
import { PaymentMethods } from '../../../../types/enums';
import { convertCamelCaseToSnakeCase } from '../../../../utils';
import {
  getPaymentMethodInitialValues,
  MobileMoneyOperators
} from '../../../../utils/payment-method';

import { ExistingVendorCard } from './vendor-cards';

// import { Currencies } from '@/types/currency';

// import { CurrencyFlags } from '../../../../utils/currency-flags';
// import { paymentMethodsData } from '../../../../utils/payout-review';

export function PaymentMethod({ onPrevious, onNext, initialData }: StepProps) {
  const [, startTransition] = useTransition();

  const { vendorDetails, paymentMethod: initialPaymentMethodData } =
    initialData;
  const vendorExists = vendorDetails?.vendor?.accountHolderName;
  const { vendor } = vendorDetails;

  const vendorName =
    vendor?.business_name?.trim() ||
    vendor?.first_name + ' ' + vendor?.last_name;
  const { data } = useSWR(vendor?.id ? `/vendors/${vendor?.id}` : null, () =>
    getVendor(vendor?.id)
  );

  // Debug: log fetched vendor details
  useEffect(() => {
    if (data?.data) {
    }
  }, [data]);

  const defaultValues: Partial<PaymentMethodFormValue> = {
    ...(vendorExists
      ? vendorDetails?.vendor
      : getPaymentMethodInitialValues(initialPaymentMethodData))
  };
  const t = useTranslations('payments.send-money.steps.payment_method');
  // const tf = useTranslations('payments.send-money.steps.payment_method.form');

  const formRef = useRef<HTMLFormElement>(null);

  const form = useForm<PaymentMethodFormValue>({
    resolver: zodResolver(paymentMethodSchema),
    mode: 'onBlur',
    defaultValues: {
      ...defaultValues,
      paymentMethod: defaultValues.paymentMethod ?? 'Bank Transfer'
    }
  });

  // const [currency, paymentMethod] = form.watch(['currency', 'paymentMethod']);

  const vendorCurrencyId = useMemo(() => {
    return (
      (vendor as any)?.currency_id ??
      (vendor as any)?.currencyId ??
      (vendor as any)?.currency?.id ??
      null
    );
  }, [vendor]);

  async function handleNext() {
    if (vendorExists) {
      const base =
        data?.data?.bank_details || data?.data?.mobile_money_details || {};
      onNext({ paymentMethod: base });
      // const custom = (data?.data as any)?.custom_bank_details;
      const values = {
        ...base,
        currency: (base as any)?.currency,
        bank_name: (base as any)?.bank_name
      };
      onNext({ paymentMethod: values });
    } else {
      startTransition(async () => {
        try {
          const base =
            data?.data?.bank_details || data?.data?.mobile_money_details || {};
          const currencyFromCustom = (data?.data as any)?.custom_bank_details
            ?.currency;
          const values = {
            ...base,
            currency: (base as any)?.currency ?? currencyFromCustom
          };
          onNext({ paymentMethod: values });
        } catch (error) {
          toast.error(error.message);
        }
      });
    }
  }

  async function handlePrevious() {
    startTransition(async () => {
      try {
        onPrevious();
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  // const isMobileMoney = paymentMethod === 'Mobile money';

  // const requiredFields = getCurrencyValidations(currency);

  // const mobileMoneyCurrencies = [
  //   Currencies.KES,
  //   Currencies.UGX,
  //   Currencies.GHS
  // ];

  return (
    <Form {...form}>
      <form
        ref={formRef}
        onSubmit={form.handleSubmit(handleNext)}
        className='w-full max-md:px-4 md:space-y-8'
      >
        <h1 className='text-2xl font-semibold capitalize tracking-tighter text-grey-800 max-md:hidden lg:text-[28px]'>
          {t('title')}
        </h1>

        <ExistingVendorCard
          t={t}
          vendorName={vendorName}
          bank={{
            bankName:
              data?.data?.bank_details?.bank_name ||
              data?.data?.mobile_money_details?.network,
            accountNumber:
              data?.data?.bank_details?.account_number ||
              data?.data?.mobile_money_details?.mobile_number,
            mobileMoneyCode:
              data?.data?.bank_details?.currency ||
              data?.data?.mobile_money_details?.local_currency,
            routingNumber:
              data?.data?.bank_details?.account_name ||
              data?.data?.mobile_money_details?.account_name
          }}
        />
        {/* {vendorExists ? (
          <></>
        ) : (
          <div className='space-y-6'>
            <NewVendorCard
              t={t}
              vendorName={vendorName}
              onPrevious={handlePrevious}
            />

            {vendorDetails?.paymentType === PaymentTypes.cross_border ? (
              <div className='space-y-6'>
                <FormField
                  control={form.control}
                  name='currency'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('form.currency.label')}</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className='bg-white'>
                            <SelectValue
                              placeholder={t('form.currency.placeholder')}
                            />
                          </SelectTrigger>
                        </FormControl>

                        <SelectContent>
                          {supportedCurrencies.slice(1).map((item) => {
                            const Icon = CurrencyFlags[item.value];
                            return (
                              <SelectItem key={item.value} value={item.value}>
                                <div className='flex flex-row items-center gap-4 py-1'>
                                  <div className='flex items-center gap-2'>
                                    <Icon width={20} height={16} />
                                    <p className='text-sm text-grey-700'>
                                      {item.value}
                                    </p>
                                  </div>
                                  <p className='text-sm text-grey-700'>
                                    {item.label}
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
                {mobileMoneyCurrencies.includes(currency as Currencies) ? (
                  <FormField
                    control={form.control}
                    name='paymentMethod'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('form.payment_method.label')}</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger className='bg-white'>
                              <SelectValue
                                placeholder={t(
                                  'form.payment_method.placeholder'
                                )}
                              />
                            </SelectTrigger>
                          </FormControl>

                          <SelectContent>
                            {paymentMethodsData.map((item) => (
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
              </div>
            ) : null}

            <div className='space-y-4 max-md:pb-20'>
              <div>
                <p className='text-sm font-medium'>
                  {t('vendor_bank_details')}
                </p>
              </div>
              <div className='space-y-4 border-t border-t-divider-primary pt-3'>
                {vendorDetails?.paymentType === PaymentTypes.cross_border &&
                  currency &&
                  currency !== Currencies.NGN ? (
                  <div>
                    {requiredFields && requiredFields.length ? (
                      <BankInformationFields
                        requiredFields={requiredFields}
                        form={form}
                        paymentMethod={paymentMethod}
                        t={tf}
                      />
                    ) : null}
                  </div>
                ) : (
                  <div>
                    {paymentMethod === 'Bank Transfer' ? (
                      <FormField
                        control={form.control}
                        name='bankName'
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('form.bank_name.label')}</FormLabel>
                            <Select
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className='bg-white'>
                                  <SelectValue
                                    placeholder={t('form.bank_name.select')}
                                  />
                                </SelectTrigger>
                              </FormControl>

                              <SelectContent>
                                {Banks.map((item) => (
                                  <SelectItem
                                    key={item.value}
                                    value={item.value}
                                  >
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
                  </div>
                )}
              </div>
              <div className='space-y-4'>
                {isMobileMoney && currency && currency !== Currencies.NGN ? (
                  <FormField
                    control={form.control}
                    name={'accountNumber'}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className='text-sm font-semibold'>
                          {t('form.momo_receiver.label')}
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
                ) : currency &&
                  (mobileMoneyCurrencies.includes(currency as Currencies) ||
                    currency === Currencies.NGN) ? (
                  <InputField<PaymentMethodFormValue>
                    control={form.control}
                    label={t('form.account_number.label')}
                    name='accountNumber'
                    placeholder={t('form.account_number.placeholder')}
                    disabled={false}
                    className='bg-white'
                  />
                ) : null}
                {currency === Currencies.NGN ? (
                  <div>
                    <p className='text-medium text-sm uppercase text-brand-dark'>
                      Customer name
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        )} */}

        <div className='mt-4 flex items-center justify-between gap-3 max-sm:flex-col-reverse'>
          <Button variant='outline' className='w-full' onClick={handlePrevious}>
            {t('button.back')}
          </Button>
          <Button
            disabled={
              vendorExists
                ? false
                : !(!vendor?.id || vendorCurrencyId === null)
                  ? !form.formState.isValid ||
                    !(
                      data?.data?.bank_details ||
                      data?.data?.mobile_money_details
                    )
                  : false
            }
            className='w-full'
            type='submit'
          >
            {t('button.next')}
          </Button>
        </div>
      </form>
    </Form>
  );
}

type BankInformationFieldsProps = {
  requiredFields: string[];
  form: any;
  paymentMethod: string;
  t: any;
};

export const BankInformationFields = ({
  requiredFields,
  form,
  paymentMethod,
  t
}: BankInformationFieldsProps) => {
  const fields =
    paymentMethod === PaymentMethods.bank
      ? requiredFields.filter((value) => value !== 'mobileMoneyCode')
      : requiredFields.filter((value) => value !== 'bankName');

  return (
    <div className='space-y-4'>
      {fields.map((field) => {
        const label_key = `${convertCamelCaseToSnakeCase(field)}.label`;
        const placeholder_key = `${convertCamelCaseToSnakeCase(field)}.placeholder`;
        return (
          <Fragment key={field}>
            {field === 'mobileMoneyCode' ? (
              <FormField
                control={form.control}
                name='mobileMoneyCode'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('mobile_money_code.label')}</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className='bg-white'>
                          <SelectValue
                            placeholder={t('mobile_money_code.placeholder')}
                          />
                        </SelectTrigger>
                      </FormControl>

                      <SelectContent>
                        {MobileMoneyOperators.map((item) => (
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
            ) : (
              <InputField<PaymentMethodFormValue>
                control={form.control}
                label={t(label_key)}
                name={field as keyof PaymentMethodFormValue}
                placeholder={t(placeholder_key)}
                disabled={false}
                className='bg-white'
              />
            )}
          </Fragment>
        );
      })}
    </div>
  );
};
