'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Country } from 'country-state-city';
import {
  ArrowLeftIcon,
  // PlusCircleIcon,
  PlusIcon,
  XCircleIcon,
  X,
  BadgePlus
} from 'lucide-react';
import {
  useRouter
  // useSearchParams
} from 'next/navigation';
import {
  useCallback,
  // useEffect,
  useState,
  useTransition
} from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import useSWR, { mutate } from 'swr';

import { DatePicker } from '@/components/date-picker';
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
import { Input, InputField } from '@/components/ui/input';
// import { MultiSelect } from '@/components/ui/multi-select';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectOption,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
// import { Separator } from '@/components/ui/separator';
// import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import { paths } from '@/config/paths';
import countries from '@/constants/countries';
import { useIsMobile } from '@/hooks/use-mobile';
import { useMultistepForm } from '@/hooks/use-multistep-form';
import { useFormatter, useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { getCurrencySymbol } from '@/lib/currency';
import { nairaToKobo, cn } from '@/lib/utils';
import { useBusiness, useUser } from '@/store';
import { Currencies } from '@/types/currency';

import { getInvoiceTaxes } from '../../api';
import {
  createInvoice,
  getCustomers,
  getWalletCurrencies
} from '../../api/invoice';
import { createInvoiceFormSchema, CreateInvoiceFormValue } from '../../schemas';
import { CreateTaxForm } from '../create-tax';

import InvoicePreview from './invoice-preview';

const InvoiceExporterStep = ({
  form,
  // customers,
  // currencies,
  // t,
  onNext,
  onBack
  // isInModal
}: any) => {
  // const router = useRouter();

  const handleNext = () => {
    onNext();
  };

  return (
    <>
      <h1 className='text-lg font-semibold text-grey-800 md:text-2xl'>
        Invoice details
      </h1>
      <div className='space-y-6'>
        <InputField
          control={form.control}
          label='Invoice title'
          name='invoice_title'
          placeholder='Enter invoice title'
          disabled={false}
        />

        <div className='flex flex-col gap-3'>
          <p className='text-sm font-semibold'>Invoice number and date</p>
          <div className='flex items-center gap-6'>
            <InputField
              control={form.control}
              label=''
              name='invoice_number'
              placeholder='Enter invoice number'
              disabled={false}
            />
            <FormField
              control={form.control}
              name={'invoice_date'}
              render={({ field }) => (
                <FormItem className='w-full'>
                  <FormControl>
                    <DatePicker
                      trigger={
                        <Input
                          className='text-left'
                          readOnly
                          placeholder='Select date'
                        />
                      }
                      {...field}
                      onDayBlur={field.onBlur}
                      selected={field.value}
                      onSelect={field.onChange}
                      mode='single'
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        <div className='flex items-center gap-6'>
          <InputField
            control={form.control}
            label='Bill of Lading Number'
            name='bill_of_lading'
            placeholder='Bill of lading number'
            disabled={false}
          />
          <InputField
            control={form.control}
            label='Reference'
            name='reference'
            placeholder='Enter reference'
            disabled={false}
          />
        </div>

        <InputField
          control={form.control}
          label='Buyer reference'
          name='buyer_reference'
          placeholder='Enter buyer reference'
          disabled={false}
        />

        <div className='mt-10 flex flex-col gap-4'>
          <p className='text-base font-semibold'>EXPORTER, CONSIGNEE & BUYER</p>

          <div className='flex flex-col gap-3'>
            <p className='text-sm font-medium'>Exporter</p>
            <button
              type='button'
              className='flex items-center gap-3 text-brand-primary'
            >
              <BadgePlus size={20} />
              <span className='text-sm'>Add exporter</span>
            </button>
          </div>

          <div className='flex flex-col gap-3'>
            <p className='text-sm font-medium'>Consignee</p>
            <button
              type='button'
              className='flex items-center gap-3 text-brand-primary'
            >
              <BadgePlus size={20} />
              <span className='text-sm'>Add consignee</span>
            </button>
          </div>

          <div className='flex flex-col gap-3'>
            <p className='text-sm font-medium'>Buyer (If not Consignee)</p>
            <button
              type='button'
              className='flex items-center gap-3 text-brand-primary'
            >
              <BadgePlus size={20} />
              <span className='text-sm'>Add buyer</span>
            </button>
          </div>
        </div>
      </div>

      <div className='flex justify-between gap-3 max-md:flex-col-reverse md:items-center'>
        <Button onClick={onBack} variant='outline' className='w-full'>
          Back
        </Button>
        <Button onClick={handleNext} className='w-full'>
          Next
        </Button>
      </div>
    </>
  );
};

const ShippingDetailsStep = ({
  form,
  // t,
  onNext,
  onPrevious
}: any) => {
  const format = useFormatter();
  const allCountries = Country.getAllCountries();
  const [selectedOriginCountry, setSelectedOriginCountry] = useState<
    any | null
  >(null);
  const [selectedDestCountry, setSelectedDestCountry] = useState<any | null>(
    null
  );

  const handleNext = () => {
    onNext();
  };

  const handleOriginCountryChange = (value: string) => {
    const country = allCountries.find((c) => c.name === value);
    setSelectedOriginCountry(country);
  };

  const handleDestCountryChange = (value: string) => {
    const country = allCountries.find((c) => c.name === value);
    setSelectedDestCountry(country);
  };

  const dispatchMethods = [
    { label: 'Air Freight', value: 'air' },
    { label: 'Sea Freight', value: 'sea' },
    { label: 'Road Transport', value: 'road' },
    { label: 'Rail Transport', value: 'rail' }
  ];

  const shipmentTypes = [
    { label: 'Full Container Load (FCL)', value: 'fcl' },
    { label: 'Less than Container Load (LCL)', value: 'lcl' },
    { label: 'Bulk Shipment', value: 'bulk' },
    { label: 'Break Bulk', value: 'break_bulk' }
  ];

  const ports = [
    { label: 'Lagos Port Complex - Nigeria', value: 'lagos_ng' },
    { label: 'Port Harcourt - Nigeria', value: 'port_harcourt_ng' },
    { label: 'Tema Port - Ghana', value: 'tema_gh' },
    { label: 'Mombasa Port - Kenya', value: 'mombasa_ke' },
    { label: 'Dubai Port - UAE', value: 'dubai_ae' },
    { label: 'Shanghai Port - China', value: 'shanghai_cn' },
    { label: 'Rotterdam Port - Netherlands', value: 'rotterdam_nl' }
  ];

  return (
    <>
      <h1 className='text-lg font-semibold text-grey-800 md:text-2xl'>
        Shipping Details
      </h1>
      <div className='space-y-6'>
        <div className='flex w-full items-center gap-6'>
          <div className='w-1/2'>
            <FormField
              control={form.control}
              name='method_of_dispatch'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Method of Dispatch</FormLabel>
                  <Select
                    disabled={false}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className='bg-white'>
                        <SelectValue placeholder='Select method of dispatch' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {dispatchMethods.map((method) => (
                        <SelectItem key={method.value} value={method.value}>
                          {method.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className='w-1/2'>
            <FormField
              control={form.control}
              name='type_of_shipment'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Type of Shipment</FormLabel>
                  <Select
                    disabled={false}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className='bg-white'>
                        <SelectValue placeholder='Select type of shipment' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {shipmentTypes.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className='flex w-full items-center gap-6'>
          <FormField
            control={form.control}
            name='country_of_origin'
            render={({ field }) => (
              <FormItem className='w-full'>
                <FormLabel className='text-sm'>
                  Country of Origin of Goods
                </FormLabel>
                <FormControl>
                  <SelectOption
                    className='h-10 truncate bg-white px-4 py-2'
                    canSearch
                    options={allCountries?.map((cu) => ({
                      label: (
                        <div className='flex items-center gap-2 text-left'>
                          <p className='text-base font-medium'>{cu.flag}</p>
                          <p className='text-xs font-normal text-grey-500'>
                            {cu.name + ' ' + cu.isoCode}
                          </p>
                        </div>
                      ),
                      value: cu.name
                    }))}
                    onChange={(e) => {
                      field.onChange(e);
                      handleOriginCountryChange(e);
                    }}
                    value={field.value}
                    placeholder='Select country of origin'
                    renderValue={() => {
                      if (!selectedOriginCountry) return null;
                      return (
                        <p className='flex items-center justify-center gap-2 text-sm font-medium text-grey-700'>
                          <span className='text-lg'>
                            {selectedOriginCountry?.flag}
                          </span>
                          {selectedOriginCountry?.name +
                            ' ' +
                            selectedOriginCountry?.isoCode}
                        </p>
                      );
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name='country_of_destination'
            render={({ field }) => (
              <FormItem className='w-full'>
                <FormLabel className='text-sm'>
                  Country of Final Destination
                </FormLabel>
                <FormControl>
                  <SelectOption
                    className='h-10 truncate bg-white px-4 py-2'
                    canSearch
                    options={allCountries?.map((cu) => ({
                      label: (
                        <div className='flex items-center gap-2 text-left'>
                          <p className='text-base font-medium'>{cu.flag}</p>
                          <p className='text-xs font-normal text-grey-500'>
                            {cu.name + ' ' + cu.isoCode}
                          </p>
                        </div>
                      ),
                      value: cu.name
                    }))}
                    onChange={(e) => {
                      field.onChange(e);
                      handleDestCountryChange(e);
                    }}
                    value={field.value}
                    placeholder='Select country of destination'
                    renderValue={() => {
                      if (!selectedDestCountry) return null;
                      return (
                        <p className='flex items-center justify-center gap-2 text-sm font-medium text-grey-700'>
                          <span className='text-lg'>
                            {selectedDestCountry?.flag}
                          </span>
                          {selectedDestCountry?.name +
                            ' ' +
                            selectedDestCountry?.isoCode}
                        </p>
                      );
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <div className='flex w-full items-center gap-6'>
          <InputField
            control={form.control}
            label='Vessel / Aircraft'
            name='vessel_aircraft'
            placeholder='Enter vessel or aircraft name'
            disabled={false}
          />

          <InputField
            control={form.control}
            label='Voyage No'
            name='voyage_no'
            placeholder='Enter voyage number'
            disabled={false}
          />
        </div>
        <div className='flex w-full items-center gap-6'>
          <div className='w-1/2'>
            <FormField
              control={form.control}
              name='port_of_loading'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Port of Loading</FormLabel>
                  <Select
                    disabled={false}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className='bg-white'>
                        <SelectValue placeholder='Select port of loading' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ports.map((port) => (
                        <SelectItem key={port.value} value={port.value}>
                          {port.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className='w-1/2'>
            <FormField
              control={form.control}
              name='port_of_discharge'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Port of Discharge</FormLabel>
                  <Select
                    disabled={false}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className='bg-white'>
                        <SelectValue placeholder='Select port of discharge' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ports.map((port) => (
                        <SelectItem key={port.value} value={port.value}>
                          {port.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className='flex items-start gap-4'>
          <FormField
            control={form.control}
            name={'date_of_departure'}
            render={({ field }) => (
              <FormItem className='w-full'>
                <FormLabel className='text-sm'>Date of Departure</FormLabel>
                <FormControl>
                  <DatePicker
                    trigger={
                      <Input
                        className='text-left'
                        readOnly
                        value={field.value ? format.dateTime(field.value) : ''}
                        placeholder='Select departure date'
                      />
                    }
                    {...field}
                    onDayBlur={field.onBlur}
                    selected={field.value}
                    onSelect={field.onChange}
                    mode='single'
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <InputField
            control={form.control}
            label='Final Destination'
            name='final_destination'
            placeholder='Enter final destination'
            disabled={false}
          />
        </div>

        <div className='flex w-full items-center gap-6'>
          <InputField
            control={form.control}
            label='Marine Cover Policy No'
            name='marine_policy_no'
            placeholder='Enter marine cover policy number'
            disabled={false}
          />

          <InputField
            control={form.control}
            label='Letter of Credit No'
            name='letter_of_credit_no'
            placeholder='Enter letter of credit number'
            disabled={false}
          />
        </div>
      </div>

      <div className='flex justify-between gap-3 max-md:flex-col-reverse md:items-center'>
        <Button onClick={onPrevious} variant='outline' className='w-full'>
          Previous
        </Button>
        <Button onClick={handleNext} className='w-full'>
          Next
        </Button>
      </div>
    </>
  );
};

const ReferenceStep = ({
  form,
  // t,
  onNext,
  onPrevious
}: any) => {
  // const format = useFormatter();

  const handleNext = () => {
    onNext();
  };

  return (
    <>
      <h1 className='text-lg font-semibold text-grey-800 md:text-2xl'>
        Reference
      </h1>
      <div className='space-y-6'>
        <div className='flex items-start gap-6'>
          <InputField
            control={form.control}
            label='Bill of Lading Number'
            name='bill_of_ladding'
            placeholder=''
            disabled={false}
          />
          <InputField
            control={form.control}
            label='Reference'
            name='reference'
            placeholder=''
            disabled={false}
          />
        </div>
        <div className='flex items-start gap-6'>
          <InputField
            control={form.control}
            label='Buyer Reference'
            name='buyer_reference'
            placeholder=''
            disabled={false}
          />
          <InputField
            control={form.control}
            label='Terms / Method of payment'
            name='reference_number'
            placeholder=''
            disabled={false}
          />
        </div>

        <InputField
          control={form.control}
          label='Additional information'
          name='info'
          placeholder=''
          disabled={false}
        />
      </div>

      <div className='flex justify-between gap-3 max-md:flex-col-reverse md:items-center'>
        <Button onClick={onPrevious} variant='outline' className='w-full'>
          Previous
        </Button>
        <Button onClick={handleNext} className='w-full'>
          Next
        </Button>
      </div>
    </>
  );
};

const ProductDetailsStep = ({
  form,
  // taxesList,
  currency,
  currencies,
  t,
  onSubmit,
  onPrevious,
  loading,
  saving,
  // isInModal,
  // setOpenTaxForm,
  getTotal
}: any) => {
  const format = useFormatter();

  const handleSave = () => {
    onSubmit('draft');
  };

  const handleSubmit = () => {
    onSubmit('unpaid');
  };

  const isSubmitEnabled = () => {
    const items = form.getValues('invoice_items');
    return (
      items?.length > 0 &&
      items.every(
        (item) => item.item && item.unit_price > 0 && item.quantity > 0
      )
    );
  };

  return (
    <>
      <h1 className='text-lg font-semibold text-grey-800 md:text-2xl'>
        Product Details
      </h1>
      <div className='space-y-6'>
        <FormField
          control={form.control}
          name='currency'
          render={({ field }) => (
            <FormItem className='w-full'>
              <FormLabel>{t('form.currency.label')}</FormLabel>
              <Select
                disabled={false}
                onValueChange={field.onChange}
                value={field.value}
              >
                <FormControl>
                  <SelectTrigger className='w-full bg-white'>
                    <SelectValue placeholder={t('form.currency.placeholder')} />
                  </SelectTrigger>
                </FormControl>

                <SelectContent>
                  {currencies?.data?.map((curr) => {
                    const country = countries?.find(
                      (c) => c.code === curr.currency
                    );
                    return (
                      <SelectItem key={curr.id} value={curr.currency}>
                        <div className='flex items-center gap-2'>
                          <span className='text-xl'>{country?.icon ?? ''}</span>
                          {curr.currency}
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

        <ItemDetails t={t} form={form} loading={loading} currency={currency} />

        <div className='border-brand-outline/20 bg-brand-outline/15 ml-auto max-w-xs space-y-2 rounded-lg border p-4 text-right'>
          <p className='text-sm font-semibold'> {t('form.total.label')}</p>
          <p className='text-2xl font-bold'>
            {format.number(getTotal().total_amount, {
              currency: currency || 'NGN',
              currencyDisplay: 'narrowSymbol',
              style: 'currency'
            })}
          </p>
        </div>
      </div>

      <div className='flex justify-between gap-3 max-md:flex-col-reverse md:items-center'>
        <Button onClick={onPrevious} variant='outline' className='w-full'>
          Previous
        </Button>
        <div className='flex gap-2 max-md:w-full'>
          <Button
            onClick={handleSave}
            loading={saving}
            variant='secondary'
            disabled={!isSubmitEnabled() || loading || saving}
            className='max-md:w-full'
          >
            {t('form.button.save')}
          </Button>
          <Button
            onClick={handleSubmit}
            loading={loading}
            disabled={!isSubmitEnabled() || saving}
            className='max-md:w-full'
          >
            {t('form.button.submit')}
          </Button>
        </div>
      </div>
    </>
  );
};

const FormSteps = [
  InvoiceExporterStep,
  ShippingDetailsStep,
  ReferenceStep,
  ProductDetailsStep
];

export const CreateCommercialInvoice = ({
  isInModal = false,
  onBack
}: {
  isInModal?: boolean;
  onBack?: () => void;
}) => {
  const t = useTranslations('invoices.new_invoice.new_invoice_form');
  const tx = useTranslations('invoices.new_tax');
  const [openTaxForm, setOpenTaxForm] = useState(false);
  const [loading, startTransition] = useTransition();
  const [saving, startSaveTransition] = useTransition();
  const business = useBusiness((state) => state.business);
  const user = useUser((state) => state.user);
  const router = useRouter();

  const {
    currentStepIndex,
    step,
    isFirstStep,
    isLastStep,
    next,
    back
    // goTo
  } = useMultistepForm(FormSteps, 0);

  const STEPS = [
    'Invoice Details',
    'Shipping Details',
    'Reference',
    'Product Details'
  ];

  const { data: taxesList } = useSWR(
    business?.id ? `/invoices/taxes/${business.id}` : null,
    () => getInvoiceTaxes(business.id)
  );

  const { data: customers } = useSWR(
    business?.id ? `/customers/business/${business.id}` : null,
    () => getCustomers(business.id)
  );

  const { data: currencies } = useSWR(
    `/wallets/currencies`,
    getWalletCurrencies
  );

  const form = useForm<CreateInvoiceFormValue>({
    resolver: zodResolver(createInvoiceFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      applied_taxes: [],
      description: '',
      discount: 0,
      currency: 'NGN',
      discount_type: 'fixed',
      due_date: new Date(),
      issued_date: new Date(),
      customer_id: '',
      invoice_items: []
    }
  });

  const [invoice_items, applied_taxes, currency, discount, discount_type] =
    form.watch([
      'invoice_items',
      'applied_taxes',
      'currency',
      'discount',
      'discount_type'
    ]);

  const getTotal = useCallback(() => {
    const subtotal = invoice_items.reduce((sum, item) => {
      return sum + item.unit_price * item.quantity;
    }, 0);

    let discountAmount = 0;
    if (discount && discount_type) {
      if (discount_type === 'percent') {
        discountAmount = subtotal * (discount / 100);
      } else if (discount_type === 'fixed') {
        discountAmount = discount;
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);

    const taxMap = new Map(
      (taxesList?.data || []).map((tax) => [
        tax.id,
        { rate: tax.tax_rate, type: tax.tax_type }
      ])
    );

    const totalTaxes = applied_taxes.reduce((sum, taxId) => {
      const tax = taxMap.get(taxId);
      if (!tax) return sum;

      if (tax.type === 'percent') {
        const percentageRate = tax.rate / 100;
        return sum + Math.round(discountedSubtotal * percentageRate);
      } else if (tax.type === 'fixed') {
        return sum + tax.rate;
      }

      return sum;
    }, 0);

    const totalAmount = discountedSubtotal + totalTaxes;

    return {
      subtotal,
      discount: discountAmount,
      discounted_subtotal: discountedSubtotal,
      total_taxes: totalTaxes,
      total_amount: totalAmount
    };
  }, [invoice_items, applied_taxes, discount, discount_type, taxesList?.data]);

  const handleBack = () => {
    if (currentStepIndex === 0) {
      const referrer = window.parent.location.href;
      const currentDomain = window.location.hostname;
      if (referrer && new URL(referrer).hostname === currentDomain) {
        router.back();
      } else {
        router.push(paths.dashboard.invoices.root());
      }
      onBack?.();
    } else {
      back();
    }
  };

  async function handleSubmit(status: 'unpaid' | 'draft') {
    const transition =
      status === 'draft' ? startSaveTransition : startTransition;

    transition(async () => {
      try {
        const data = form.getValues();
        const toDateOnly = (d?: Date | string): string | undefined => {
          if (!d) return undefined;
          const date = typeof d === 'string' ? new Date(d) : d;
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        };
        const selectedTaxes = taxesList?.data
          ?.filter((tax) => data.applied_taxes.includes(tax.id))
          .map((tax) => ({
            tax_title: tax.tax_title,
            tax_type: tax.tax_type,
            tax_rate: tax.tax_rate
          }));

        const { total_amount, subtotal: sub_total, total_taxes } = getTotal();

        const invoicePayload = {
          ...data,
          invoice_items: data.invoice_items.map((item) => ({
            ...item,
            unit_price: nairaToKobo(item.unit_price)
          })),
          applied_taxes: selectedTaxes || [],
          user_id: user?.id,
          total_amount: nairaToKobo(total_amount),
          sub_total: nairaToKobo(sub_total),
          total_taxes: nairaToKobo(total_taxes),
          business_id: business?.id,
          status,
          // Normalize dates to date-only strings to avoid timezone shifts
          issued_date: toDateOnly(
            (data as any).invoice_date || data.issued_date
          )!,
          due_date: toDateOnly(data.due_date)!
        };

        const res = await createInvoice(invoicePayload);
        mutate(`/invoices/business/${business.id}`);
        mutate(`/invoices/overview/${business.id}`);

        if (status === 'draft') {
          toast.success(res.message);
          router.back();
        } else {
          router.push(paths.dashboard.invoices.details(res.data.id));
          onBack?.();
        }
      } catch (error) {
        toast.error(error.message);
      }
    });
  }
  // const formValues = form.watch();
  const Step = step;

  return (
    <div className='w-full sm:py-12'>
      <div className='flex items-start max-md:flex-col'>
        <StepIndicator
          currentStepIndex={currentStepIndex}
          back={handleBack}
          STEPS={STEPS}
        />
        <div className='w-full max-md:pt-4 md:pr-5 lg:w-1/2'>
          <Form {...form}>
            <div className='w-full space-y-6 pb-10'>
              <Step
                form={form}
                customers={customers}
                currencies={currencies}
                taxesList={taxesList}
                currency={currency}
                t={t}
                onNext={next}
                onPrevious={back}
                onBack={handleBack}
                onSubmit={handleSubmit}
                loading={loading}
                saving={saving}
                isFirstStep={isFirstStep}
                isLastStep={isLastStep}
                isInModal={isInModal}
                setOpenTaxForm={setOpenTaxForm}
                getTotal={getTotal}
              />
            </div>
          </Form>
        </div>
        <div className='w-full max-md:pt-4 md:pr-5 lg:w-1/2'>
          <InvoicePreview
          // invoiceTitle={formValues.invoice_title}
          // invoiceNumber={formValues.invoice_number}
          // invoiceDate={formValues.invoice_date ? new Date(formValues.invoice_date).toLocaleDateString() : ''}
          // billOfLading={formValues.bill_of_lading}
          // reference={formValues.reference}
          // buyerReference={formValues.buyer_reference}
          // exporter={formValues.exporter}
          // cosignee={formValues.consignee}
          // buyer={formValues.buyer}
          // methodOfDispatch={formValues.method_of_dispatch}
          // typeOfShipment={formValues.type_of_shipment}
          // countryOfOrigin={formValues.country_of_origin}
          // countryOfDestination={formValues.country_of_destination}
          // vesselAircraft={formValues.vessel_aircraft}
          // voyageNo={formValues.voyage_no}
          // portOfLoading={formValues.port_of_loading}
          // portOfDischarge={formValues.port_of_discharge}
          // dateOfDeparture={formValues.date_of_departure ? new Date(formValues.date_of_departure).toLocaleDateString() : ''}
          // finalDestination={formValues.final_destination}
          // paymentTerms={formValues.payment_terms}
          // marinePolicyNo={formValues.marine_policy_no}
          // letterOfCreditNo={formValues.letter_of_credit_no}
          // additionalInfo={formValues.additional_info}
          // bankDetails={formValues.bank_details}
          // authorizedSignatory={formValues.authorized_signatory}
          // signature={formValues.signature}
          // invoiceItems={formValues.invoice_items || []}
          // currency={formValues.currency || 'NGN'}
          // totalAmount={getTotal().total_amount}
          // consignmentAmount={getTotal().subtotal}
          />
        </div>
      </div>

      <Modal
        modal={true}
        open={openTaxForm}
        toggleModal={setOpenTaxForm}
        title={tx('title')}
      >
        <CreateTaxForm onCancel={() => setOpenTaxForm(false)} />
      </Modal>
    </div>
  );
};

function StepIndicator({
  currentStepIndex,
  back,
  STEPS
}: {
  currentStepIndex: number;
  back: VoidFunction;
  STEPS: string[];
}) {
  const isMobile = useIsMobile();

  return (
    <div className='flex w-full flex-col md:w-1/3 md:items-center'>
      {isMobile ? (
        <div className='flex items-center justify-between border py-3 pl-1 pr-4'>
          <div className='flex items-center gap-2'>
            <Button size='sm' variant='ghost' onClick={back}>
              {currentStepIndex === 0 ? (
                <X size={20} />
              ) : (
                <ArrowLeftIcon width={24} height={24} />
              )}
            </Button>
            <h2 className='text-base font-semibold text-grey-800'>
              {STEPS[currentStepIndex]}
            </h2>
          </div>
          <p className='text-sm font-medium text-grey-400'>
            {currentStepIndex + 1} of {STEPS.length}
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

function ItemDetails({
  form,
  t,
  loading,
  currency
}: {
  form: any;
  loading: boolean;
  t: TFunction<'invoices.new_invoice.new_invoice_form'>;
  currency: string;
}) {
  const { fields, append, remove } = useFieldArray<CreateInvoiceFormValue>({
    control: form.control,
    name: 'invoice_items'
  });

  const watchItems = form.watch('invoice_items');
  const format = useFormatter();

  return (
    <div>
      <p className='pb-6 font-semibold'> {t('form.item_details.label')}</p>
      <div className='space-y-6'>
        {fields.length > 0 &&
          fields.map((field, index) => (
            <div className='flex items-center gap-4' key={field.id}>
              <div className='grid flex-1 grid-cols-2 items-start justify-between gap-4 sm:grid-cols-5'>
                <InputField<CreateInvoiceFormValue>
                  control={form.control}
                  labelClassName='pb-2 font-semibold text-xs'
                  label={t('form.item_details.item.label')}
                  placeholder={t('form.item_details.item.placeholder')}
                  name={`invoice_items.${index}.item`}
                  disabled={loading}
                />

                <InputField
                  control={form.control}
                  labelClassName='pb-2 font-semibold text-xs'
                  label='HS Code'
                  placeholder='Enter HS code'
                  name={`invoice_items.${index}.hs_code`}
                  disabled={loading}
                />

                <InputField<CreateInvoiceFormValue>
                  control={form.control}
                  labelClassName='pb-2 font-semibold text-xs'
                  label={t('form.item_details.price_per_unit.label')}
                  placeholder={t(
                    'form.item_details.price_per_unit.placeholder'
                  )}
                  type='number'
                  startIcon={
                    <span className='text-xs font-semibold'>
                      {getCurrencySymbol(
                        (currency as Currencies) || Currencies.NGN
                      )}
                    </span>
                  }
                  name={`invoice_items.${index}.unit_price`}
                  disabled={loading}
                />

                <InputField<any>
                  control={form.control}
                  labelClassName='pb-2 font-semibold text-xs'
                  label={t('form.item_details.quanitity.label')}
                  placeholder={t('form.item_details.quanitity.placeholder')}
                  type='number'
                  name={`invoice_items.${index}.quantity`}
                  disabled={loading}
                />

                <div className='flex items-end justify-between gap-4'>
                  <div className='space-y-3 py-2 text-left'>
                    <p className='text-xs font-semibold text-grey-600'>
                      {t('form.item_details.subtotal.label')}
                    </p>
                    <p
                      className='font-semibold'
                      key={form.watch('invoice_items')}
                    >
                      {format.number(
                        Number(watchItems[index].unit_price) *
                          Number(watchItems[index].quantity) || 0,
                        {
                          currency: currency || 'NGN',
                          currencyDisplay: 'narrowSymbol',
                          style: 'currency'
                        }
                      )}
                    </p>
                  </div>
                  <Button
                    onClick={() => remove(index)}
                    size='icon'
                    className='rounded-full'
                    variant='ghost'
                  >
                    <XCircleIcon className='h-4 w-4 text-error-primary' />
                  </Button>
                </div>
              </div>
            </div>
          ))}

        <Button
          variant='secondary'
          type='button'
          onClick={() =>
            append({
              item: '',
              hs_code: '',
              unit_price: 0,
              quantity: 1
            })
          }
        >
          <PlusIcon /> {t('form.item_details.new_btn')}
        </Button>
      </div>
    </div>
  );
}
