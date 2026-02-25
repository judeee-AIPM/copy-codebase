'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeftIcon,
  PlusCircleIcon,
  PlusIcon,
  XCircleIcon
} from 'lucide-react';
import { Info } from 'lucide-react';
// import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, useTransition } from 'react';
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
import countries from '@/constants/countries';
import {
  getBusinessWallets,
  getCustomers,
  getInvoice,
  getInvoiceTaxes,
  updateInvoice,
  UpdateInvoicePayload
} from '@/features/invoices/api/invoice';
import { CreateTaxForm } from '@/features/invoices/components/create-tax';
import {
  createInvoiceFormSchema,
  CreateInvoiceFormValue
} from '@/features/invoices/schemas';
import { useFormatter, useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { getCurrencySymbol } from '@/lib/currency';
import { koboToNaira, nairaToKobo } from '@/lib/utils';
import { useBusiness } from '@/store';
import { Currencies } from '@/types/currency';

type UpdateInvoiceProps = {
  id: string;
  onClose?: () => void;
};

export const UpdateInvoice: React.FC<UpdateInvoiceProps> = ({
  id,
  onClose
}) => {
  const t = useTranslations('invoices.new_invoice.new_invoice_form');
  const tx = useTranslations('invoices.new_tax');
  const [openTaxForm, setOpenTaxForm] = useState(false);
  const [loading, startTransition] = useTransition();
  const [saving, startSaveTransition] = useTransition();
  const format = useFormatter();
  const business = useBusiness((state) => state.business);

  const { data: invoiceData, isLoading: isLoadingInvoice } = useSWR(
    id ? `/invoices/${id}` : null,
    () => getInvoice(id)
  );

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
      customer_id: '',
      invoice_items: [{ item: '', unit_price: undefined, quantity: undefined }]
    }
  });

  useEffect(() => {
    if (invoiceData?.data) {
      const invoice = invoiceData.data;

      const appliedTaxIds = invoice.applied_taxes
        .map((appliedTax: any) => {
          const tax = taxesList?.data?.find(
            (t) => t.tax_title === appliedTax.tax_title
          );
          return tax?.id;
        })
        .filter(Boolean);

      form.reset({
        customer_id: invoice.customer.id,
        currency: invoice.currency || 'NGN',
        description: invoice.description || '',
        discount: invoice.discount || undefined,
        discount_type: invoice.discount_type || 'fixed',
        due_date: new Date(invoice.due_date),
        issued_date: new Date(invoice.issued_date),
        invoice_items: invoice.invoice_items.map((item: any) => ({
          id: item.id, // Keep the existing item ID
          item: item.item,
          quantity: item.quantity,
          unit_price: koboToNaira(item.unit_price)
        })),
        applied_taxes: appliedTaxIds
      });
    }
  }, [invoiceData, taxesList, form]);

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
  }, [invoice_items, applied_taxes, discount, discount_type, taxesList?.data]);

  const handleBack = () => {
    onClose?.();
  };

  function handleSubmit(data: CreateInvoiceFormValue) {
    startTransition(async () => {
      try {
        const selectedTaxes = taxesList?.data
          ?.filter((tax) => data.applied_taxes.includes(tax.id))
          .map((tax) => ({
            tax_title: tax.tax_title,
            tax_type: tax.tax_type === 'percent' ? 'percentage' : 'fixed',
            tax_rate: tax.tax_rate
          }));

        const { total_amount, subtotal: sub_total, total_taxes } = getTotal();

        const toDateOnly = (d?: Date | string): string | undefined => {
          if (!d) return undefined;
          const date = typeof d === 'string' ? new Date(d) : d;
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        };

        const invoicePayload: UpdateInvoicePayload = {
          id: id,
          description: data.description,
          status: 'unpaid',
          due_date: toDateOnly(data.due_date)!,
          issued_date: toDateOnly(data.issued_date)!,
          discount: data.discount ? Number(data.discount) : 0,
          discount_type:
            data.discount_type === 'percent' ? 'percentage' : 'fixed',
          currency: data.currency,
          sub_total: nairaToKobo(sub_total),
          total_taxes: nairaToKobo(total_taxes),
          total_amount: nairaToKobo(total_amount),
          invoice_items: data.invoice_items.map((item: any) => ({
            ...(item.id && { id: item.id }), // Include id if it exists (for existing items)
            item: item.item,
            quantity: Number(item.quantity),
            unit_price: nairaToKobo(Number(item.unit_price))
          })),
          applied_taxes: selectedTaxes || []
        };

        const res = await updateInvoice(invoicePayload);
        mutate(`/invoices/business/${business.id}`);
        mutate(`/invoices/overview/${business.id}`);
        mutate(`/invoices/${id}`);
        toast.success(res.message || 'Invoice updated successfully!');
        onClose?.();
      } catch (error: any) {
        toast.error(error.message || 'Failed to update invoice');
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
            tax_type: tax.tax_type === 'percent' ? 'percentage' : 'fixed',
            tax_rate: tax.tax_rate
          }));

        const { total_amount, subtotal: sub_total, total_taxes } = getTotal();

        const toDateOnly = (d?: Date | string): string | undefined => {
          if (!d) return undefined;
          const date = typeof d === 'string' ? new Date(d) : d;
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        };

        const invoicePayload: UpdateInvoicePayload = {
          id: id,
          description: data.description,
          status: 'draft',
          due_date: toDateOnly(data.due_date)!,
          issued_date: toDateOnly(data.issued_date)!,
          discount: data.discount ? Number(data.discount) : 0,
          discount_type:
            data.discount_type === 'percent' ? 'percentage' : 'fixed',
          currency: data.currency,
          sub_total: nairaToKobo(sub_total),
          total_taxes: nairaToKobo(total_taxes),
          total_amount: nairaToKobo(total_amount),
          invoice_items: data.invoice_items.map((item: any) => ({
            ...(item.id && { id: item.id }), // Include id if it exists (for existing items)
            item: item.item,
            quantity: Number(item.quantity),
            unit_price: nairaToKobo(Number(item.unit_price))
          })),
          applied_taxes: selectedTaxes || []
        };

        const res = await updateInvoice(invoicePayload);
        mutate(`/invoices/business/${business.id}`);
        mutate(`/invoices/overview/${business.id}`);
        mutate(`/invoices/${id}`);
        toast.success(res.message || 'Invoice saved as draft!');
        onClose?.();
      } catch (error: any) {
        toast.error(error.message || 'Failed to save invoice');
      }
    });
  }

  if (isLoadingInvoice) {
    return (
      <div className='flex h-full items-center justify-center'>
        <p className='text-grey-500'>Loading invoice...</p>
      </div>
    );
  }

  return (
    <div className='flex h-full flex-col'>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className='flex h-full w-full flex-col'
        >
          <div className='flex flex-wrap items-center justify-between gap-2 border-b bg-surface-primary px-4 py-3'>
            <div className='flex items-center gap-2'>
              <Button variant='ghost' onClick={handleBack} type='button'>
                <ArrowLeftIcon />
                <span>{t('back')}</span>
              </Button>
              <Separator orientation='vertical' className='h-6' />
              <h2 className='whitespace-nowrap px-2 font-semibold text-grey-800'>
                Edit Invoice
              </h2>
            </div>
            <div className='flex items-center gap-2'>
              <Button
                onClick={() => handleSave(form.getValues())}
                loading={saving}
                variant='secondary'
                type='button'
                disabled={!form.formState.isValid || loading || saving}
              >
                {t('form.button.save')}
              </Button>
              <Button
                loading={loading}
                type='submit'
                disabled={!form.formState.isValid || saving}
              >
                {t('form.button.submit')}
              </Button>
            </div>
          </div>

          <div className='flex-1 overflow-auto'>
            {customers && (
              <div className='mx-auto max-w-screen-lg space-y-8 p-1 px-4 py-8 sm:px-6'>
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
                          disabled={true}
                          showDropdownIcon={false}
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
                          modal={true}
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
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Separator />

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

                <Separator />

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
                          modalPopover={true}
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

                <Separator />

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
                                <p className='max-w-[200px] text-xs'>
                                  The date when this invoice is issued to the
                                  customer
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
                                <p className='max-w-[200px] text-xs'>
                                  The deadline by which the customer must pay
                                  this invoice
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
                              const issuedDate = form.getValues('issued_date');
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
                          placeholder={t('form.description.placeholder')}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className='flex items-center justify-end gap-2'>
                  <Button
                    onClick={() => handleSave(form.getValues())}
                    loading={saving}
                    variant='secondary'
                    type='button'
                    disabled={!form.formState.isValid || loading || saving}
                  >
                    {t('form.button.save')}
                  </Button>
                  <Button
                    loading={loading}
                    type='submit'
                    disabled={!form.formState.isValid || saving}
                  >
                    {t('form.button.submit')}
                  </Button>
                </div>
              </div>
            )}
          </div>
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
      <p className='pb-6 font-semibold'> {t('form.item_details.label')}</p>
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

              <div className='flex items-end justify-between gap-4'>
                <div className='space-y-3 py-2 text-left'>
                  <p className='text-xs font-semibold text-grey-600'>Amount</p>
                  <p
                    className='font-semibold'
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
                  type='button'
                  disabled={fields.length === 1}
                >
                  <XCircleIcon className='h-4 w-4 text-error-primary' />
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
