'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  ArrowLeftIcon,
  ArrowRight,
  Check,
  PlusCircleIcon,
  PlusIcon
} from 'lucide-react';
import { Info } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useState, useTransition } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import useSWR, { mutate } from 'swr';

import { DeleteIcon } from '@/assets/svgs';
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
import { MultiSelect } from '@/components/ui/multi-select';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectOption,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/components/ui/toast';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';
import { paths } from '@/config/paths';
import countries from '@/constants/countries';
import { StepIndicator } from '@/features/dealroom/components/buy/new-request/stepindicator';
import { useFormatter, useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { getCurrencySymbol } from '@/lib/currency';
import { nairaToKobo } from '@/lib/utils';
import { useBusiness, useUser } from '@/store';
import { Currencies } from '@/types/currency';

import { getInvoiceTaxes } from '../../api';
import {
  createInvoice,
  getBusinessWallets,
  getCustomers,
  sendInvoice
} from '../../api/invoice';
import { createInvoiceFormSchema, CreateInvoiceFormValue } from '../../schemas';
import { CreateTaxForm } from '../create-tax';
import InvoiceCardDetail from '../view-invoice/invoice-detail-card';

const STEPS = ['Invoice Details', 'Items & Pricing'];

export const CreateInvoice = ({
  isInModal = false,
  onBack
}: {
  isInModal?: boolean;
  onBack?: () => void;
}) => {
  const t = useTranslations('invoices.new_invoice.new_invoice_form');
  const tx = useTranslations('invoices.new_tax');
  const [openTaxForm, setOpenTaxForm] = useState(false);
  const [openPreview, setOpenPreview] = useState(false);
  const [loading, startTransition] = useTransition();
  const [saving, startSaveTransition] = useTransition();
  const [currentStep, setCurrentStep] = useState(0);
  const format = useFormatter();
  const business = useBusiness((state) => state.business);
  const user = useUser((state) => state.user);

  const { data: taxesList } = useSWR(
    business?.id ? `/invoices/taxes/${business.id}` : null,
    () => getInvoiceTaxes(business.id)
  );

  const { data: customers } = useSWR(
    business?.id ? `/customers/business/${business.id}` : null,
    () => getCustomers(business.id)
  );

  const { data: currencies } = useSWR(
    business?.id ? `/wallets/business/${business.id}` : null,
    () => getBusinessWallets(business.id)
  );

  const params = useSearchParams();
  const customerId = params.get('customer');

  const selectedCustomer = customerId
    ? customers?.data.find((c) => c.id === customerId)
    : null;

  const customer = selectedCustomer ? selectedCustomer.id : '';

  const form = useForm<CreateInvoiceFormValue>({
    resolver: zodResolver(createInvoiceFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      applied_taxes: [],
      description: '',
      discount: undefined,
      currency: 'NGN',
      discount_type: 'fixed',
      due_date: new Date(),
      issued_date: new Date(),
      customer_id: customer,
      invoice_items: [{ item: '', unit_price: undefined, quantity: undefined }]
    }
  });

  const [
    invoice_items,
    applied_taxes,
    currency,
    discount,
    discount_type,
    customer_id,
    issued_date,
    due_date,
    description
  ] = form.watch([
    'invoice_items',
    'applied_taxes',
    'currency',
    'discount',
    'discount_type',
    'customer_id',
    'issued_date',
    'due_date',
    'description'
  ]);

  const getTotal = useCallback(() => {
    const subtotal = invoice_items.reduce((sum, item) => {
      const unitPrice = Number(item.unit_price) || 0;
      const quantity = Number(item.quantity) || 0;
      return sum + unitPrice * quantity;
    }, 0);

    let discountAmount = 0;
    if (discount && discount_type) {
      if (discount_type === 'percent') {
        discountAmount = subtotal * (Number(discount) / 100);
      } else if (discount_type === 'fixed') {
        discountAmount = Number(discount);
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
  }, [taxesList?.data, invoice_items, applied_taxes, discount, discount_type]);

  const router = useRouter();

  const handleBack = () => {
    const referrer = window.parent.location.href;
    const currentDomain = window.location.hostname;
    if (referrer && new URL(referrer).hostname === currentDomain) {
      router.back();
    } else {
      router.push(paths.dashboard.invoices.root());
    }
    onBack?.();
  };

  function handleSubmit(data: CreateInvoiceFormValue) {
    startTransition(async () => {
      try {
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
            unit_price: nairaToKobo(Number(item.unit_price)),
            quantity: Number(item.quantity)
          })),
          applied_taxes: selectedTaxes || [],
          user_id: user?.id,
          total_amount: nairaToKobo(total_amount),
          sub_total: nairaToKobo(sub_total),
          total_taxes: nairaToKobo(total_taxes),
          business_id: business?.id,
          status: 'unpaid'
        };

        const res = await createInvoice(invoicePayload);

        mutate(`/invoices/business/${business.id}`);
        mutate(`/invoices/overview/${business.id}`);

        toast.success(res.message);

        const invoiceId = res.data.id;

        try {
          const sendRes = await sendInvoice(invoiceId);
          toast.success(sendRes.message || 'Invoice sent successfully!');
        } catch (sendError) {
          toast.error(
            sendError.message || 'Invoice created but failed to send'
          );
        }

        router.push(paths.dashboard.invoices.details(invoiceId));
        onBack?.();
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  async function handleSave(data: CreateInvoiceFormValue) {
    startSaveTransition(async () => {
      try {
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
            quantity: parseInt(item.quantity as unknown as string, 10),
            unit_price: nairaToKobo(Number(item.unit_price))
          })),
          applied_taxes: selectedTaxes || [],
          user_id: user?.id,
          total_amount: nairaToKobo(total_amount),
          sub_total: nairaToKobo(sub_total),
          total_taxes: nairaToKobo(total_taxes),
          business_id: business?.id,
          status: 'draft'
        };

        const res = await createInvoice(invoicePayload);
        mutate(`/invoices/business/${business.id}`);
        mutate(`/invoices/overview/${business.id}`);
        toast.success(res.message);
        router.back();
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  const handleNextStep = async () => {
    const isValid = await form.trigger([
      'customer_id',
      'issued_date',
      'due_date'
    ]);

    if (!isValid) {
      return;
    }

    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePreviousStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Get invoice preview data
  const selectedCustomerData = customers?.data.find(
    (c) => c.id === customer_id
  );
  const totals = getTotal();

  const invoicePreviewData = {
    id: 'DRAFT',
    biller: [
      {
        name: business?.name || '',
        email: user?.email || '',
        phone: user?.phone_number || ''
        // address: business?.address || ''
      }
    ],
    billedTo: selectedCustomerData
      ? [
          {
            name: selectedCustomerData.name,
            email: selectedCustomerData.email,
            phone: selectedCustomerData.mobile_number || ''
            // address: selectedCustomerData.address || ''
          }
        ]
      : [],
    invoiceDetails: [
      {
        number: 'DRAFT',
        rate: '',
        date: issued_date ? format.dateTime(issued_date) : '',
        dueDate: due_date ? format.dateTime(due_date) : ''
      }
    ],
    invoiceItems: invoice_items.map((item) => ({
      code: '',
      project: item.item,
      unit_type: '',
      unit_price: Number(item.unit_price) || 0,
      quantity: Number(item.quantity) || 0
    })),
    currency: currency || 'NGN',
    totalAmount: totals.total_amount,
    tax: totals.total_taxes,
    discount: totals.discount,
    paymentInfo: {
      accountNumber:
        //  business?.account_number ||
        '1234567890',
      bankName: 'Globus bank'
      // business?.bank_name ||
    },
    paymentMemo: description || 'Payment should be made within the next 15 days'
  };

  return (
    <div>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className='w-full pb-10'
        >
          <div className='sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b bg-surface-primary py-3'>
            <div className='flex items-center gap-2'>
              <Button variant='ghost' onClick={handleBack}>
                <ArrowLeftIcon />
              </Button>
              <Separator orientation='vertical' className='h-6' />
              <h2 className='whitespace-nowrap px-2 font-semibold text-grey-800 max-xsm:hidden'>
                {t('title')}
              </h2>
            </div>
            <div className='flex items-center gap-2 px-2'>
              <Button
                onClick={() => handleSave(form.getValues())}
                loading={saving}
                variant='secondary'
                disabled={!form.formState.isValid || loading || saving}
                className='max-md:hidden'
              >
                {t('form.button.save')}
              </Button>
              <Button
                variant='outline'
                className='md:hidden'
                type='button'
                onClick={() => setOpenPreview(true)}
              >
                View Invoice
              </Button>
            </div>
          </div>

          {customers && (
            <div className='grid grid-cols-1 gap-8 lg:grid-cols-2'>
              <div className='space-y-8 p-4 lg:px-20 lg:py-6'>
                <StepIndicator steps={STEPS} currentStep={currentStep} />

                {currentStep === 0 && (
                  <div className='space-y-6'>
                    <FormField
                      control={form.control}
                      name={'customer_id'}
                      render={({ field }) => (
                        <FormItem className='w-full'>
                          <FormLabel className='text-sm'>
                            {t('form.customer.label')}
                          </FormLabel>
                          <FormControl>
                            <SelectOption
                              className='h-10 truncate px-4 py-2'
                              disabled={!!selectedCustomer}
                              showDropdownIcon={!selectedCustomer}
                              canSearch
                              options={customers?.data.map((cu) => ({
                                label: (
                                  <div className='text-left'>
                                    <p className='pb-1 text-sm font-medium text-grey-700'>
                                      {cu.name}
                                    </p>
                                    <p className='text-xs font-normal text-grey-500'>
                                      {cu.email}{' '}
                                      {cu.mobile_number ? (
                                        <span>| {cu.mobile_number}</span>
                                      ) : null}
                                    </p>
                                  </div>
                                ),
                                value: cu.id
                              }))}
                              onChange={field.onChange}
                              value={field.value}
                              modal={isInModal}
                              placeholder={t('form.customer.placeholder')}
                              renderValue={(val) => {
                                const selectedCustomer = customers?.data?.find(
                                  (c) => c.id === val
                                );
                                if (!selectedCustomer) return null;
                                return (
                                  <p className='text-sm font-medium text-grey-700'>
                                    {selectedCustomer?.name}{' '}
                                    {selectedCustomer.mobile_number ? (
                                      <span>
                                        | {selectedCustomer?.mobile_number}
                                      </span>
                                    ) : null}
                                  </p>
                                );
                              }}
                              header={({ closePopover }) => (
                                <Button
                                  onClick={() => {
                                    closePopover();
                                    router.push(
                                      paths.dashboard.customers.add()
                                    );
                                  }}
                                  className='w-full justify-start'
                                  variant='ghost'
                                  size='sm'
                                >
                                  <PlusCircleIcon />
                                  {t('form.customer.new_button')}
                                </Button>
                              )}
                            />
                          </FormControl>

                          <FormMessage />
                        </FormItem>
                      )}
                    />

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
                              <SelectTrigger className='w-full'>
                                <SelectValue
                                  placeholder={t('form.currency.placeholder')}
                                />
                              </SelectTrigger>
                            </FormControl>

                            <SelectContent>
                              {currencies?.data?.map((currency) => {
                                const country = countries?.find(
                                  (c) => c.code === currency.currency
                                );
                                return (
                                  <SelectItem
                                    key={currency.id}
                                    value={currency.currency}
                                  >
                                    <div className='flex items-center gap-2'>
                                      <span className='text-xl'>
                                        {country?.icon ?? ''}
                                      </span>
                                      {currency.currency}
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

                    <div className='flex items-start gap-4'>
                      <FormField
                        control={form.control}
                        name={'issued_date'}
                        render={({ field }) => (
                          <FormItem className='w-full'>
                            <FormLabel className='flex items-center gap-1.5 text-sm'>
                              {t('form.issue_date.label')}
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Info className='h-3.5 w-3.5 text-grey-500' />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className='max-w-[320px] rounded-md border border-divider-secondary bg-white p-3 text-xs leading-snug text-grey-700 shadow-lg'>
                                      The date when this invoice is issued to
                                      the customer
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </FormLabel>

                            <FormControl>
                              <DatePicker
                                trigger={
                                  <Input
                                    className='text-left'
                                    readOnly
                                    value={format.dateTime(field.value)}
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
                      <FormField
                        control={form.control}
                        name={'due_date'}
                        render={({ field }) => (
                          <FormItem className='w-full'>
                            <FormLabel className='flex items-center gap-1.5 text-sm'>
                              {t('form.due_date.label')}
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Info className='h-3.5 w-3.5 text-grey-500' />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className='max-w-[320px] rounded-md border border-divider-secondary bg-white p-3 text-xs leading-snug text-grey-700 shadow-lg'>
                                      The deadline by which the customer must
                                      pay this invoice
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </FormLabel>

                            <FormControl>
                              <DatePicker
                                trigger={
                                  <Input
                                    className='text-left'
                                    readOnly
                                    value={format.dateTime(field.value)}
                                  />
                                }
                                {...field}
                                onDayBlur={field.onBlur}
                                selected={field.value}
                                onSelect={field.onChange}
                                mode='single'
                                disabled={(date) => {
                                  // Disable dates before the issued date
                                  const issuedDate =
                                    form.getValues('issued_date');
                                  if (!issuedDate) return false;
                                  return date < issuedDate;
                                }}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name={'description'}
                      render={({ field }) => (
                        <FormItem className='w-full'>
                          <FormLabel className='text-sm'>
                            {t('form.description.label')}{' '}
                            <span className='text-grey-500'>
                              ({t('form.description.label_sub')})
                            </span>
                          </FormLabel>

                          <FormControl>
                            <Textarea
                              placeholder={'Add description'}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className='mt-6 flex w-full justify-between gap-2 sm:gap-4'>
                      <Button
                        variant='outline'
                        type='button'
                        className='w-[50%]'
                        onClick={onBack}
                      >
                        Cancel
                      </Button>
                      <Button
                        type='button'
                        className='flex w-[50%] items-center'
                        onClick={handleNextStep}
                        disabled={!customer_id}
                      >
                        <span className='text-white'>Continue</span>
                        <ArrowRight className='text-white' size={12} />
                      </Button>
                    </div>
                  </div>
                )}

                {currentStep === 1 && (
                  <div className='space-y-6'>
                    <ItemDetails
                      t={t}
                      form={form}
                      loading={loading}
                      currency={currency}
                    />

                    <Separator />

                    <FormField
                      control={form.control}
                      name={'applied_taxes'}
                      render={({ field }) => (
                        <FormItem className='w-full'>
                          <FormLabel className='text-sm'>
                            {t('form.taxes.label')}
                          </FormLabel>
                          <FormControl>
                            <MultiSelect
                              ref={field.ref}
                              onBlur={field.onBlur}
                              options={(taxesList?.data ?? []).map((tx) => ({
                                label: (
                                  <p className=''>
                                    {tx.tax_title}{' '}
                                    <span className='text-grey-500'>
                                      :{' '}
                                      {tx.tax_type === 'percent'
                                        ? `${tx.tax_rate}%`
                                        : `${currency || 'NGN'} ${tx.tax_rate}`}
                                    </span>
                                  </p>
                                ),
                                value: tx.id
                              }))}
                              onChange={field.onChange}
                              value={field.value}
                              modalPopover={isInModal}
                              placeholder={t('form.taxes.placeholder')}
                              maxCount={3}
                              header={({ closePopover }) => (
                                <Button
                                  onClick={() => {
                                    setOpenTaxForm(true);
                                    closePopover();
                                  }}
                                  className='w-full justify-start'
                                  variant='ghost'
                                  size='sm'
                                >
                                  <PlusCircleIcon />
                                  {t('form.taxes.new_button')}
                                </Button>
                              )}
                            />
                          </FormControl>

                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className='space-y-6'>
                      <p className='text-sm'>{t('form.discount.label')}</p>
                      <div className='flex items-center gap-6 sm:gap-4'>
                        <FormField
                          control={form.control}
                          name='discount_type'
                          render={({ field }) => (
                            <FormItem className='shrink-0'>
                              <FormControl>
                                <div className='flex w-fit items-center gap-2 rounded-full bg-divider-secondary p-[2px]'>
                                  <button
                                    type='button'
                                    onClick={() => field.onChange('percent')}
                                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                      field.value === 'percent'
                                        ? 'bg-white text-grey-800 shadow-sm'
                                        : 'text-grey-600 hover:text-grey-800'
                                    }`}
                                  >
                                    %
                                  </button>
                                  <button
                                    type='button'
                                    onClick={() => field.onChange('fixed')}
                                    className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                                      field.value === 'fixed'
                                        ? 'bg-white text-grey-800 shadow-sm'
                                        : 'text-grey-600 hover:text-grey-800'
                                    }`}
                                  >
                                    {currency || 'NGN'}
                                  </button>
                                </div>
                              </FormControl>
                            </FormItem>
                          )}
                        />

                        <InputField<CreateInvoiceFormValue>
                          control={form.control}
                          name='discount'
                          placeholder={t('form.discount.value.placeholder')}
                          disabled={loading}
                          className='flex-1'
                          type='number'
                        />
                      </div>
                    </div>

                    <div className='border-brand-outline/20 flex w-full items-center justify-between space-y-2 rounded-[6px] border bg-divider-primary p-2'>
                      <p className='text-sm font-semibold text-grey-700'>
                        {' '}
                        {t('form.total.label')}
                      </p>
                      <p className='text-2xl font-bold text-grey-800'>
                        {format.number(getTotal().total_amount, {
                          currency: currency || 'NGN',
                          currencyDisplay: 'narrowSymbol',
                          style: 'currency'
                        })}
                      </p>
                    </div>
                    <div className='mt-6 flex w-full justify-between gap-2 sm:gap-4'>
                      <Button
                        variant='outline'
                        type='button'
                        className='flex w-[50%] items-center gap-2'
                        onClick={handlePreviousStep}
                      >
                        <ArrowLeft className='text-grey-700' />
                        <span className='text-grey-700'>Invoice details</span>
                      </Button>
                      <Button
                        loading={loading}
                        type='submit'
                        className='flex w-[50%] items-center gap-2'
                        disabled={!form.formState.isValid || saving}
                      >
                        <span className='text-white'>Send invoice</span>
                        <Check className='text-white' size={12} />
                      </Button>
                    </div>
                    <div className='flex items-center justify-between gap-2'>
                      {/* <div className='flex items-center gap-2'>
                        <Button
                          onClick={() => handleSave(form.getValues())}
                          loading={saving}
                          variant='secondary'
                          disabled={
                            !form.formState.isValid || loading || saving
                          }
                        >
                          {t('form.button.save')}
                        </Button>
                        
                      </div> */}
                    </div>
                  </div>
                )}
              </div>

              <div className='sticky top-24 hidden h-fit bg-divider-secondary px-20 py-10 lg:block'>
                <InvoiceCardDetail {...invoicePreviewData} />
              </div>
            </div>
          )}
        </form>
      </Form>

      <Modal
        modal={true}
        open={openTaxForm}
        toggleModal={setOpenTaxForm}
        title={tx('title')}
      >
        <CreateTaxForm onCancel={() => setOpenTaxForm(false)} />
      </Modal>

      {/* Mobile: Invoice preview modal */}
      <Modal
        modal={true}
        open={openPreview}
        toggleModal={setOpenPreview}
        title={'Invoice'}
        fullScreen
      >
        <div className='sm:p-6'>
          <InvoiceCardDetail {...invoicePreviewData} />
        </div>
      </Modal>
    </div>
  );
};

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
      <div className='space-y-6'>
        {fields.map((field, index) => (
          <div className='flex items-center gap-4' key={field.id}>
            <div className='grid flex-1 grid-cols-2 items-start justify-between gap-4 sm:grid-cols-2'>
              <InputField<CreateInvoiceFormValue>
                control={form.control}
                labelClassName='pb-2 font-semibold text-xs'
                label={'Product/Service name'}
                placeholder={'Enter Item name'}
                name={`invoice_items.${index}.item`}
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
              <InputField<CreateInvoiceFormValue>
                control={form.control}
                labelClassName='pb-2 font-semibold text-xs'
                label={'Unit price'}
                placeholder={t('form.item_details.price_per_unit.placeholder')}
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

              <div className='flex items-start gap-4'>
                <div className='flex-1 py-2 text-left'>
                  <p className='mb-2 text-xs font-semibold text-grey-600'>
                    Amount
                  </p>

                  <p
                    className='rounded-lg bg-surface-primary px-2 py-2 font-semibold'
                    key={form.watch('invoice_items')}
                  >
                    {format.number(
                      (Number(watchItems[index]?.unit_price) || 0) *
                        (Number(watchItems[index]?.quantity) || 0),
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
                  disabled={fields.length === 1}
                >
                  <DeleteIcon />
                </Button>
              </div>
            </div>
          </div>
        ))}

        <button
          type='button'
          className='flex items-center gap-2 text-xs text-brand-primary'
          onClick={() =>
            append({
              item: '',
              unit_price: undefined,
              quantity: undefined
            })
          }
        >
          <PlusIcon size={12} /> Add Item
        </button>
      </div>
    </div>
  );
}
