/* eslint-disable react-hooks/exhaustive-deps */
'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Country } from 'country-state-city';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import { ArrowLeftIcon, CirclePlus, Loader2Icon, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import useSWR, { mutate } from 'swr';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { InputField, Input } from '@/components/ui/input';
import { PhoneInput } from '@/components/ui/phone-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectOption,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PaymentMethods } from '@/features/payments/types/enums';
import { useDebounce } from '@/hooks/use-debounce';
import { useIsMobile } from '@/hooks/use-mobile';
import { useMultistepForm } from '@/hooks/use-multistep-form';
import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';
import { useBusiness } from '@/store';

import {
  getBanks,
  getCountries,
  getCurrencies,
  getOperators,
  getPaymentMethods
} from '../../api';
import { createVendor, resolveAccountNumber } from '../../api/vendor';
import { createVendorFormSchema, CreateVendorFormValue } from '../../schemas';

type VendorTypeTabProps = {
  t: any;
  onSelect: (v: string) => void;
};

const TabsData = (t: any) => [
  {
    label: t('vendor_types.individual'),
    value: 'individual'
  },
  {
    label: t('vendor_types.corporate'),
    value: 'corporate'
  }
];

const VendorTypeTab = ({ t, onSelect }: VendorTypeTabProps) => {
  return (
    <Tabs
      onValueChange={(v) => onSelect(v)}
      defaultValue='individual'
      className='w-full justify-between'
    >
      <TabsList className='mb-4 h-auto w-full justify-between rounded-full border-b border-divider-secondary bg-[#EEF0EE] p-1'>
        {TabsData(t).map((tab) => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className='h-auto w-1/2 rounded-full !border-none pt-3 data-[state=active]:bg-white data-[state=active]:shadow'
          >
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

const VendorDetailsStep = ({
  form,
  countries,
  t,
  onNext
}: {
  form: any;
  countries: any;
  t: any;
  onNext: (data: any) => void;
  isFirstStep: boolean;
}) => {
  const vendor_type = form.watch('vendor_type');
  const handleNext = () => {
    const currentValues = form.getValues();
    const optionallyRequiredFields =
      currentValues.vendor_type === 'individual'
        ? ['first_name', 'last_name']
        : ['name'];
    const step1Fields = ['country', 'email', ...optionallyRequiredFields];
    const step1Data = Object.fromEntries(
      step1Fields.map((field) => [field, currentValues[field]])
    );

    const isStep1Valid = step1Fields.every((field) => {
      return currentValues[field] && currentValues[field].trim() !== '';
    });

    if (isStep1Valid) {
      onNext(step1Data);
    }
  };

  const isNextEnabled = () => {
    const currentValues = form.getValues();
    const optionallyRequiredFields =
      currentValues.vendor_type === 'individual'
        ? ['first_name', 'last_name']
        : ['name'];
    const requiredFields = ['country', 'email', ...optionallyRequiredFields];
    return requiredFields.every(
      (field) => currentValues[field] && currentValues[field].trim() !== ''
    );
  };

  return (
    <>
      <h1 className='text-lg font-semibold capitalize text-grey-800 md:text-2xl'>
        {t('vendor_details')}
      </h1>
      <div className='space-y-6'>
        <VendorTypeTab
          t={t}
          onSelect={(v) => form.setValue('vendor_type', v)}
        />
        {vendor_type === 'individual' ? (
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
        ) : (
          <InputField<CreateVendorFormValue>
            control={form.control}
            label={t('fields.name.label')}
            placeholder={t('fields.name.placeholder')}
            name={'name'}
            className='bg-white'
            disabled={false}
          />
        )}
        <InputField<CreateVendorFormValue>
          control={form.control}
          label={t('fields.email.label')}
          placeholder={t('fields.email.placeholder')}
          name={'email'}
          type='email'
          className='bg-white'
          disabled={false}
        />
        <FormField
          control={form.control}
          name={'country'}
          render={({ field }) => (
            <FormItem className='w-full'>
              <FormLabel className='text-sm'>
                {t('fields.country.label')}
              </FormLabel>
              <FormControl>
                <SelectOption
                  className='h-10 truncate bg-white px-4 py-2'
                  showDropdownIcon={!!countries?.data?.length}
                  canSearch
                  options={
                    countries?.data
                      ? countries.data.map((item) => {
                          const cou = Country.getCountryByCode(item?.iso_code);
                          return {
                            label: (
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
                            ),
                            value: item.id
                          };
                        })
                      : []
                  }
                  onChange={(e) => {
                    field.onChange(e);
                  }}
                  value={field.value}
                  placeholder={t('fields.country.placeholder')}
                />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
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
      </div>

      <div className='flex justify-between gap-3 max-md:flex-col-reverse md:items-center'>
        {/* <Button
          onClick={() => {
            router.back();
          }}
          variant='outline'
          className='w-full'
        >
          {t('button.back')}
        </Button> */}
        <Button
          onClick={handleNext}
          className='w-full'
          disabled={!isNextEnabled()}
        >
          Next
        </Button>
      </div>
    </>
  );
};

const AccountDetailsStep = ({
  form,
  banks,
  operators,
  paymentMethods,
  paymentMethod,
  bankName,
  t,
  onSubmit,
  onPrevious,
  isLoading,
  countries,
  setCustomBankInfo
}: {
  form: any;
  banks: any;
  currencies: any;
  operators: any;
  paymentMethods: any;
  country: string;
  paymentMethod: string;
  bankName: string;
  countries: any;
  t: any;
  onSubmit: () => void;
  onPrevious: (data: any) => void;
  isLoading: boolean;
  isLastStep: boolean;
  setCustomBankInfo: (info: any) => void;
}) => {
  const [bankCode, setBankCode] = useState<null | string>(null);
  const [swiftCode, setSwiftCode] = useState<null | string>(null);
  const [loading, startTransition] = useTransition();
  const [showAddBankModal, setShowAddBankModal] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [newSwiftCode, setNewSwiftCode] = useState('');
  const [newBankCode, setNewBankCode] = useState('');

  const [mobile_number, account_number, bank_name, country] = form.watch([
    'mobile_number',
    'account_number',
    'bank_name',
    'country'
  ]);
  const accountNumber = useDebounce(account_number, 500);
  const mobileNumber = useDebounce(mobile_number, 500);

  const selectedCountry = countries?.data?.find((c) => c.id === country);
  const isNigeria = selectedCountry?.iso_code === 'NG';

  const handlePrevious = () => {
    const currentValues = form.getValues();
    onPrevious(currentValues);
  };

  const isSubmitEnabled = () => {
    const currentValues = form.getValues();

    if (!currentValues.paymentMethod) return false;

    if (currentValues.paymentMethod === 'bank') {
      return (
        currentValues.bank_name &&
        currentValues.account_number &&
        currentValues.account_name
      );
    } else if (currentValues.paymentMethod === 'mobile_money') {
      return (
        currentValues.mobile_money_operator &&
        currentValues.mobile_number &&
        currentValues.account_name
      );
    }
    return false;
  };

  async function validateAccountNumber() {
    try {
      const currency =
        countries?.data?.find((c) => c.id === form.getValues('country'))
          ?.local_currency || 'NGN';
      const type = paymentMethod === 'bank' ? 'bank_account' : 'mobile_money';
      const phoneNumber = mobileNumber
        ? parsePhoneNumberFromString(mobileNumber)
        : '';
      const formatted = phoneNumber
        ? phoneNumber.format('E.164').replace('+', '')
        : '';
      const operator = form.getValues('mobile_money_operator');
      const selectedOperator = operator
        ? operators?.data?.find((o) => o.id === operator)?.network_code
        : null;

      const payload = {
        account_number: type === 'bank_account' ? accountNumber : formatted,
        ...(type === 'bank_account'
          ? currency === 'NGN'
            ? { bank_code: bankCode }
            : { bank_swift_code: swiftCode }
          : { mobile_money_code: selectedOperator }),
        currency,
        type
      };

      startTransition(async () => {
        const response = await resolveAccountNumber(payload as any);
        form.setValue('account_name', response?.data?.account_name);
      });
    } catch {
      // logger({ error });
    }
  }

  useEffect(() => {
    if (isNigeria) {
      if (
        (paymentMethod === 'bank' && accountNumber?.length >= 10) ||
        (paymentMethod === 'mobile_money' && mobileNumber?.length >= 16)
      ) {
        validateAccountNumber();
      } else if (
        (paymentMethod === 'bank' && !accountNumber?.length) ||
        (paymentMethod === 'mobile_money' && !mobileNumber?.length)
      ) {
        form.setValue('account_name', '');
      }
    }
  }, [accountNumber, mobileNumber, bank_name, isNigeria]);

  return (
    <>
      <h1 className='text-lg font-semibold capitalize text-grey-800 md:text-2xl'>
        {t('account_details')}
      </h1>
      <div className='space-y-6'>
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

        {paymentMethod === 'bank' ? (
          <>
            <FormField
              control={form.control}
              name={'bank_name'}
              render={({ field }) => (
                <FormItem className='w-full'>
                  <FormLabel className='text-sm'>
                    {t('fields.bank_name.label')}
                  </FormLabel>
                  <FormControl>
                    <SelectOption
                      className='h-10 truncate bg-white px-4 py-2'
                      showDropdownIcon={!!banks?.data?.length}
                      canSearch
                      header={({ closePopover }) => (
                        <div className='px-1'>
                          <Button
                            variant='ghost'
                            className='flex items-center p-0 text-grey-700 hover:bg-transparent'
                            onClick={() => {
                              setShowAddBankModal(true);
                              closePopover();
                            }}
                          >
                            <CirclePlus />
                            <span>Add Bank</span>
                          </Button>
                        </div>
                      )}
                      options={
                        banks?.data
                          ? banks?.data?.map((item) => ({
                              label: item.bank_name,
                              value: item.id
                            }))
                          : []
                      }
                      onChange={(e) => {
                        field.onChange(e);
                        setSwiftCode(
                          banks?.data?.find((b) => b.id === e)?.swift_code
                        );
                        setBankCode(
                          banks?.data?.find((b) => b.id === e)?.bank_code
                        );

                        // Clear custom bank info when selecting existing bank
                        setCustomBankInfo({
                          isCustom: false,
                          details: null
                        });
                      }}
                      value={field.value}
                      placeholder={t('fields.bank_name.select_placeholder')}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <Modal
              open={showAddBankModal}
              toggleModal={setShowAddBankModal}
              title={'Add Bank'}
              footer={
                <div className='flex w-full items-center justify-end gap-2'>
                  <Button
                    variant='outline'
                    type='button'
                    onClick={() => setShowAddBankModal(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type='button'
                    onClick={async () => {
                      const name = newBankName.trim();
                      const swift = newSwiftCode.trim();
                      const code = newBankCode.trim();
                      if (!name) return;
                      const countryId = form.getValues('country');
                      const key = countryId
                        ? `payment-methods/banks/${countryId}`
                        : null;
                      const tmpId = `tmp_${Date.now()}`;
                      const newBank: any = {
                        id: tmpId,
                        bank_name: name,
                        swift_code: swift || null,
                        bank_code: code || null
                      };
                      if (key) {
                        mutate(
                          key,
                          (current: any) => ({
                            ...(current || {}),
                            data: current?.data
                              ? [newBank, ...current.data]
                              : [newBank]
                          }),
                          false
                        );
                      }
                      form.setValue('bank_name', tmpId);
                      setSwiftCode(swift || null);
                      setBankCode(code || null);

                      // Set custom bank info for payload generation
                      setCustomBankInfo({
                        isCustom: true,
                        details: {
                          bank_name: name,
                          swift_code: swift || null,
                          bank_code: code || null
                        }
                      });

                      setShowAddBankModal(false);
                      setNewBankName('');
                      setNewSwiftCode('');
                      setNewBankCode('');
                    }}
                  >
                    Save
                  </Button>
                </div>
              }
            >
              <div className='space-y-4'>
                <div>
                  <FormLabel className='text-sm'>Bank Name</FormLabel>
                  <Input
                    value={newBankName}
                    onChange={(e) => setNewBankName(e.target.value)}
                    placeholder={'Enter bank name'}
                    className='bg-white'
                  />
                </div>
                <div>
                  <FormLabel className='text-sm'>SWIFT Code</FormLabel>
                  <Input
                    value={newSwiftCode}
                    onChange={(e) => setNewSwiftCode(e.target.value)}
                    placeholder={'Enter SWIFT code'}
                    className='bg-white'
                  />
                </div>
                <div>
                  <FormLabel className='text-sm'>
                    Bank Code (if applicable)
                  </FormLabel>
                  <Input
                    value={newBankCode}
                    onChange={(e) => setNewBankCode(e.target.value)}
                    placeholder={'Enter bank code'}
                    className='bg-white'
                  />
                </div>
              </div>
            </Modal>

            {bankName && (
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
                          const target = e.currentTarget as HTMLInputElement;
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
              </>
            )}
          </>
        ) : paymentMethod === 'mobile_money' ? (
          <>
            <FormField
              control={form.control}
              name='mobile_money_operator'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    {t('fields.mobile_money_operator.label')}
                  </FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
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
          </>
        ) : null}

        {isNigeria && (loading || form.getValues('account_name')) ? (
          <div className='w-full rounded-lg bg-brand-disabled px-4 py-3'>
            {loading ? (
              <div className='mx-auto w-fit'>
                <Loader2Icon size={20} className='animate-spin' />
              </div>
            ) : (
              <p className='text-sm font-medium uppercase text-grey-600'>
                {form.getValues('account_name')}
              </p>
            )}
          </div>
        ) : null}

        {/* Show manual input for non-Nigerian countries */}
        {!isNigeria &&
          (bankName || form.getValues('mobile_money_operator')) && (
            <InputField<CreateVendorFormValue>
              control={form.control}
              label={t('fields.account_name.label')}
              name='account_name'
              placeholder={t('fields.account_name.placeholder')}
              disabled={false}
              className='bg-white'
            />
          )}
      </div>

      <div className='flex justify-between gap-3 max-md:flex-col-reverse md:items-center'>
        <Button onClick={handlePrevious} variant='outline' className='w-full'>
          Previous
        </Button>
        <Button
          onClick={onSubmit}
          loading={isLoading}
          className='w-full'
          disabled={!isSubmitEnabled()}
        >
          {t('button.add_vendor')}
        </Button>
      </div>
    </>
  );
};

const FormSteps = [VendorDetailsStep, AccountDetailsStep];

export const AddVendorForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [formValues, setFormValues] = useState({});
  const [customBankInfo, setCustomBankInfo] = useState<{
    isCustom: boolean;
    details: any;
  }>({
    isCustom: false,
    details: null
  });

  const business = useBusiness((state) => state.business);
  const searchParams = useSearchParams();
  const payment = searchParams.get('payment');

  const { currentStepIndex, step, isFirstStep, isLastStep, next, back } =
    useMultistepForm(FormSteps, 0);

  const router = useRouter();
  const t = useTranslations('vendors.add_vendor.form');
  const STEPS = [t('vendor_details'), t('account_details')];
  const STEPS_MOBILE = [t('vendor_details'), t('account_details')];

  const form = useForm<CreateVendorFormValue>({
    resolver: zodResolver(createVendorFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      vendor_type: 'individual',
      first_name: '',
      last_name: '',
      email: '',
      paymentMethod: PaymentMethods.bank,
      bank_name: '',
      account_number: '',
      street: '',
      city: '',
      state: '',
      zip_code: '',
      mobile_money_operator: '',
      mobile_number: '',
      account_name: '',
      country: ''
    }
  });

  const [country, paymentMethod, bankName] = form.watch([
    'country',
    'paymentMethod',
    'bank_name'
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

  useEffect(() => {
    if (Object.keys(formValues).length > 0) {
      Object.keys(formValues).forEach((key) => {
        form.setValue(key as keyof CreateVendorFormValue, formValues[key]);
      });
    }
  }, [formValues, form]);

  function generateCreateVendorPayload(
    form: CreateVendorFormValue,
    isCustomBank: boolean,
    customBankDetails: any
  ) {
    const selectedCountry = countries.data?.find((c) => c.id === form.country);
    const countryCurrency = currencies?.data?.[0];
    const base = {
      ...(form.vendor_type === 'individual'
        ? { first_name: form.first_name, last_name: form.last_name }
        : { business_name: form.name }),
      email: form.email,
      business_id: business?.id,
      vendor_type: form.vendor_type,
      vendor_address: {
        street: form.street,
        city: form.city,
        state: form.state,
        zip_code: form.zip_code,
        country: selectedCountry?.name
      }
    };

    if (form.paymentMethod === 'bank') {
      const payload: any = {
        ...base,
        bank_details: {
          currency_id: countryCurrency?.id,
          account_name: form.account_name,
          account_number: form.account_number
        }
      };

      if (isCustomBank && customBankDetails) {
        payload.custom_bank_details = {
          bank_code: customBankDetails.bank_code || null,
          swift_code: customBankDetails.swift_code || null,
          bank_name: customBankDetails.bank_name,
          currency: selectedCountry?.local_currency || 'USD'
        };
      }

      return payload;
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

  async function addVendor() {
    try {
      setIsLoading(true);
      const data = form.getValues();
      const body = generateCreateVendorPayload(
        data,
        customBankInfo.isCustom,
        customBankInfo.details
      );
      const res = await createVendor(body);
      mutate(`/vendors/business/${business.id}`);
      toast.success(t('toast.add_vendor_success'));
      if (payment) {
        router.push(`/payments/send-money/${res.data.id}`);
      } else {
        router.push('/vendors');
      }
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  const Step = step;

  return (
    <div className='mx-auto w-full sm:py-12'>
      <div className='flex items-start max-md:flex-col'>
        <StepIndicator
          currentStepIndex={currentStepIndex}
          back={back}
          STEPS={STEPS}
          STEPS_MOBILE={STEPS_MOBILE}
        />
        <div className='md:1/2 w-full max-md:pt-4 md:pr-5 lg:w-1/3'>
          <Form {...form}>
            <div className='w-full space-y-6 pb-10'>
              <Step
                form={form}
                countries={countries}
                paymentMethods={paymentMethods}
                banks={banks}
                currencies={currencies}
                operators={operators}
                country={country}
                paymentMethod={paymentMethod}
                bankName={bankName}
                t={t}
                onNext={(data) => {
                  setFormValues((prev) => ({ ...prev, ...data }));
                  next();
                }}
                onPrevious={(data) => {
                  setFormValues((prev) => ({ ...prev, ...data }));
                  back();
                }}
                onSubmit={addVendor}
                isLoading={isLoading}
                isFirstStep={isFirstStep}
                isLastStep={isLastStep}
                setCustomBankInfo={setCustomBankInfo}
              />
            </div>
          </Form>
        </div>
      </div>
    </div>
  );
};

function StepIndicator({
  currentStepIndex,
  back,
  STEPS,
  STEPS_MOBILE
}: {
  currentStepIndex: number;
  back: VoidFunction;
  STEPS: string[];
  STEPS_MOBILE: string[];
}) {
  const isMobile = useIsMobile();
  const router = useRouter();

  const handleBack = () => {
    if (currentStepIndex === 0) {
      router.back();
    } else {
      back();
    }
  };

  return (
    <div className='hidden md:flex md:w-1/3 md:flex-col md:items-center'>
      {isMobile ? (
        <div className='flex items-center justify-between border py-3 pl-1 pr-4'>
          <div className='flex items-center gap-2'>
            <Button size='sm' variant='ghost' onClick={handleBack}>
              {currentStepIndex === 0 ? (
                <X size={20} />
              ) : (
                <ArrowLeftIcon width={24} height={24} />
              )}
            </Button>
            <h2 className='text-base font-semibold text-grey-800'>
              {STEPS_MOBILE[currentStepIndex]}
            </h2>
          </div>
          <p className='text-sm font-medium text-grey-400'>
            {currentStepIndex + 1} of 2
          </p>
        </div>
      ) : (
        <div>
          {STEPS.map((step, index) => (
            <div
              key={index}
              className={cn(
                'border-l-2 px-4 py-2 transition duration-500',
                currentStepIndex >= index
                  ? 'border-brand-primary font-medium text-grey-800'
                  : 'border-divider-primary text-grey-400'
              )}
            >
              <p className='text-sm'>{step}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
