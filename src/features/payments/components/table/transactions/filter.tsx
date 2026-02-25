const html2canvas = (await import('html2canvas')).default;
const jsPDF = (await import('jspdf')).default;
import { zodResolver } from '@hookform/resolvers/zod';
import { Filter, Upload } from 'lucide-react';
import React, { Fragment, useState, useTransition } from 'react';
import { createRoot } from 'react-dom/client';
import { useForm } from 'react-hook-form';

import CSV from '@/assets/icons/csv.svg';
import PDF from '@/assets/icons/pdf.svg';
import CalendarIcon from '@/assets/icons/trailicon.svg';
import { DatePicker } from '@/components/date-picker';
import { Modal } from '@/components/modal';
import StatementOfAccount from '@/components/statement-of-account';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage
} from '@/components/ui/form';
import { Separator } from '@/components/ui/separator';
import {
  getBusinessTransactions,
  getBusinessWallets
} from '@/features/payments/api';
import {
  exportStatementFormSchema,
  ExportStatementFormValue
} from '@/features/payments/schemas/export-statmeent.schema';
import { useFormatter, useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { useBusiness } from '@/store';
import { StatusProps } from '@/types';

import { FilterState } from '..';

const filterOptions = (i18n: TFunction<'payments.filter.filters'>) => [
  {
    title: i18n('date.title'),
    type: 'date',
    subItems: [
      {
        label: i18n('date.sub_items.all_time'),
        value: 'all'
      },
      {
        label: i18n('date.sub_items.week.desktop'),
        value: 'seven_days'
      },
      {
        label: i18n('date.sub_items.month.desktop'),
        value: 'thirty_days'
      },
      {
        label: i18n('date.sub_items.quarter.desktop'),
        value: 'three_months'
      },
      {
        label: i18n('date.sub_items.six_months.desktop'),
        value: 'six_months'
      },
      {
        label: i18n('date.sub_items.custom'),
        value: 'custom'
      }
    ]
  },
  {
    title: i18n('payment_method.title'),
    type: 'payment_method',
    subItems: [
      {
        label: i18n('payment_method.sub_items.bank_transfer'),
        value: 'bank_transfer'
      }
    ]
  },
  {
    title: i18n('account.title'),
    type: 'account',
    subItems: [
      {
        label: i18n('account.sub_items.ngn_wallet'),
        value: 'ngn_wallet'
      }
    ]
  },
  {
    title: i18n('status.title'),
    type: 'status',
    subItems: [
      {
        label: i18n('status.sub_items.successful'),
        value: 'success'
      },
      {
        label: i18n('status.sub_items.pending'),
        value: 'pending'
      },
      {
        label: i18n('status.sub_items.failed'),
        value: 'failed'
      }
    ]
  }
];

interface AllPaymentsFilterProps {
  onFilterChange: (filters: FilterState) => void;
}

export default function AllPaymentsFilter({
  onFilterChange
}: AllPaymentsFilterProps) {
  const [filters, setFilters] = useState<FilterState>({});
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>({});
  const [loading, startTransition] = useTransition();
  const format = useFormatter();

  const t = useTranslations('payments.filter.filters');
  const te = useTranslations('payments.export');

  const [show, setShow] = React.useState(false);
  const [status, setStatus] = React.useState<StatusProps>('idle');
  const business = useBusiness((state) => state.business);

  function handleCancel() {
    setShow(!show);
    setStatus('idle');
    form.reset();
  }

  const handleFilterChange = (
    type: string,
    value: string,
    checked: boolean
  ) => {
    const newFilters = { ...filters };

    if (type === 'date') {
      if (value === 'custom') return;
      newFilters.date = checked ? value : undefined;
      newFilters.dateRange = undefined;
    } else if (type === 'status') {
      const statuses = newFilters.statuses || [];
      newFilters.statuses = checked
        ? [...statuses, value]
        : statuses.filter((s) => s !== value);
    } else if (type === 'payment_method') {
      const methods = newFilters.paymentMethods || [];
      newFilters.paymentMethods = checked
        ? [...methods, value]
        : methods.filter((m) => m !== value);
    } else if (type === 'account') {
      const accounts = newFilters.accounts || [];
      newFilters.accounts = checked
        ? [...accounts, value]
        : accounts.filter((a) => a !== value);
    }

    setFilters(newFilters);
    onFilterChange(newFilters);
  };

  const handleDateRangeChange = (range: any) => {
    setDateRange(range);
    if (range?.from && range?.to) {
      const newFilters = {
        ...filters,
        dateRange: { from: range.from, to: range.to },
        date: undefined
      };
      setFilters(newFilters);
      onFilterChange(newFilters);
    }
  };

  const isFilterActive = (type: string, value: string) => {
    if (type === 'date') return filters.date === value;
    if (type === 'status') return filters.statuses?.includes(value);
    if (type === 'payment_method')
      return filters.paymentMethods?.includes(value);
    if (type === 'account') return filters.accounts?.includes(value);
    return false;
  };

  const activeFiltersCount = [
    filters.date,
    ...(filters.statuses || []),
    ...(filters.paymentMethods || []),
    ...(filters.accounts || [])
  ].filter(Boolean).length;

  const form = useForm<ExportStatementFormValue>({
    resolver: zodResolver(exportStatementFormSchema(te)),
    mode: 'onTouched',
    defaultValues: {
      pdf: false,
      csv: false
    }
  });

  async function handleSubmit(data: ExportStatementFormValue) {
    startTransition(async () => {
      try {
        const fromDate = new Date(data.date.from);
        fromDate.setHours(0, 0, 0, 0);

        const toDate = new Date(data.date.to);

        toDate.setDate(toDate.getDate() + 1);
        toDate.setHours(0, 0, 0, 0);

        const res = await getBusinessTransactions(
          business.id,
          'all',
          1,
          10000000,
          fromDate.toISOString(),
          toDate.toISOString()
        );

        const wallets = await getBusinessWallets(business.id);

        const tempContainer = document.createElement('div');
        tempContainer.style.position = 'fixed';
        tempContainer.style.left = '-10000px';
        tempContainer.style.top = '0';
        tempContainer.style.width = '794px';
        tempContainer.style.backgroundColor = 'white';
        document.body.appendChild(tempContainer);

        const root = createRoot(tempContainer);
        root.render(
          <StatementOfAccount
            transaction={res?.data?.transactions}
            date={data.date}
            account={wallets?.data[0]?.virtual_account[0]?.account_number}
          />
        );

        await new Promise((resolve) => setTimeout(resolve, 2500));
        void tempContainer.offsetHeight;

        const canvas = await html2canvas(tempContainer, {
          scale: 2,
          useCORS: true,
          allowTaint: false,
          backgroundColor: '#ffffff',
          logging: true,
          width: tempContainer.scrollWidth,
          height: tempContainer.scrollHeight
        });

        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'px',
          format: [794, 1123]
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();

        const paddingY = 40;
        const paddingX = 20;

        const contentWidth = pageWidth - 2 * paddingX;
        const contentHeight = pageHeight - 2 * paddingY;

        const imgWidth = contentWidth;
        const imgHeight = (canvas.height * contentWidth) / canvas.width;

        const totalPages = Math.ceil(imgHeight / contentHeight);

        for (let pageNumber = 0; pageNumber < totalPages; pageNumber++) {
          if (pageNumber > 0) {
            pdf.addPage();
          }

          const sourceY =
            (pageNumber * contentHeight * canvas.width) / contentWidth;

          const sourceHeight = Math.min(
            (contentHeight * canvas.width) / contentWidth,
            canvas.height - sourceY
          );

          const pageCanvas = document.createElement('canvas');
          pageCanvas.width = canvas.width;
          pageCanvas.height = sourceHeight;

          const ctx = pageCanvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

            ctx.drawImage(
              canvas,
              0,
              sourceY,
              canvas.width,
              sourceHeight,
              0,
              0,
              canvas.width,
              sourceHeight
            );

            const pageImgData = pageCanvas.toDataURL('image/jpeg', 0.98);
            const pageImgHeight = (sourceHeight * contentWidth) / canvas.width;

            pdf.addImage(
              pageImgData,
              'JPEG',
              paddingX,
              paddingY,
              imgWidth,
              pageImgHeight,
              undefined,
              'FAST'
            );
          }
        }

        const fileName = `statement-${format.dateTime(data.date.from)}-${format.dateTime(data.date.to)}.pdf`;
        pdf.save(fileName);

        root.unmount();
        document.body.removeChild(tempContainer);

        setStatus('success');
        form.reset();
      } catch (error) {
        console.error('PDF generation error:', error);
        setStatus('error');
      }
    });
  }

  return (
    <div className='flex items-center justify-between'>
      <div className='flex items-center gap-2'>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size='sm'
              variant='outline'
              className='flex items-center gap-1 !rounded-lg !p-2'
            >
              <Filter className='text-grey-800' />
              <p className='text-xs font-medium text-grey-700'>
                {t('add_filter')}
              </p>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className='w-[200px]'>
            <DropdownMenuGroup>
              {filterOptions(t).map((option) => (
                <DropdownMenuSub key={option.title}>
                  <DropdownMenuSubTrigger>
                    <p className='text-xs font-medium'>{option.title}</p>
                  </DropdownMenuSubTrigger>
                  <DropdownMenuPortal>
                    <DropdownMenuSubContent>
                      {option.subItems.map((item) => (
                        <Fragment key={item.value}>
                          {item.value === 'custom' ? (
                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger className='w-full'>
                                <p className='text-xs font-medium'>
                                  {t('date.sub_items.custom')}
                                </p>
                              </DropdownMenuSubTrigger>
                              <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                  <Calendar
                                    autoFocus
                                    mode='range'
                                    selected={dateRange as any}
                                    onSelect={handleDateRangeChange}
                                  />
                                </DropdownMenuSubContent>
                              </DropdownMenuPortal>
                            </DropdownMenuSub>
                          ) : (
                            <DropdownMenuItem
                              className='flex min-w-[200px] items-center justify-between'
                              onSelect={(e) => e.preventDefault()}
                            >
                              <p className='text-xs font-medium'>
                                {item.label}
                              </p>
                              <Checkbox
                                checked={isFilterActive(
                                  option.type,
                                  item.value
                                )}
                                onCheckedChange={(checked) => {
                                  handleFilterChange(
                                    option.type,
                                    item.value,
                                    checked as boolean
                                  );
                                }}
                                className={`h-5 w-5 !rounded-[6px] border border-gray-300 !shadow-none ${
                                  isFilterActive(option.type, item.value)
                                    ? 'border-none !bg-brand-dark'
                                    : 'bg-white'
                                } hover:border-green-500/50 hover:bg-green-500/5`}
                              />
                            </DropdownMenuItem>
                          )}
                        </Fragment>
                      ))}
                    </DropdownMenuSubContent>
                  </DropdownMenuPortal>
                </DropdownMenuSub>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <Separator orientation='vertical' className='bg-black' />
        <div>
          <p className='text-xs text-grey-400'>
            {activeFiltersCount > 0
              ? `${activeFiltersCount} filter${activeFiltersCount > 1 ? 's' : ''} applied`
              : t('no_filter')}
          </p>
        </div>
      </div>
      <div>
        <Modal
          open={show}
          autoClose={true}
          toggleModal={handleCancel}
          hideTitle={status !== 'idle'}
          containerClassName={status !== 'idle' ? 'max-w-lg' : ''}
          trigger={
            <Button size='sm' variant='outline'>
              <p className='text-xs font-medium'>{te('title')}</p>
              <Upload />
            </Button>
          }
          title={te('form.title')}
        >
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSubmit)} className='w-full'>
              <p className='text-xs'>{te('form.date.title')}</p>
              <div className='mt-2 flex w-full gap-4 pb-4'>
                <div className='flex-1'>
                  <FormField
                    control={form.control}
                    name={'date.from'}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <DatePicker
                            trigger={
                              <button
                                type='button'
                                className='flex w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-[0.6rem] py-[0.6rem] hover:bg-gray-50 sm:h-auto'
                              >
                                <CalendarIcon className='w-4 flex-shrink-0 text-black' />
                                <span className='truncate text-xs text-gray-400 sm:text-xs'>
                                  {field.value
                                    ? new Date(field.value).toLocaleDateString()
                                    : te('form.date.from.placeholder')}
                                </span>
                              </button>
                            }
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                            }}
                            mode='single'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className='flex-1'>
                  <FormField
                    control={form.control}
                    name={'date.to'}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <DatePicker
                            trigger={
                              <button
                                type='button'
                                className='flex w-full items-center gap-2 rounded-lg border border-gray-300 bg-white px-[0.6rem] py-[0.6rem] hover:bg-gray-50 sm:h-auto'
                              >
                                <CalendarIcon className='w-4 flex-shrink-0 text-black' />
                                <span className='truncate text-xs text-gray-400 sm:text-xs'>
                                  {field.value
                                    ? new Date(field.value).toLocaleDateString()
                                    : te('form.date.to.placeholder')}
                                </span>
                              </button>
                            }
                            selected={field.value}
                            onSelect={(date) => {
                              field.onChange(date);
                            }}
                            mode='single'
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className='flex w-full gap-4 border-b pb-8'>
                <div className='flex-1'>
                  <FormField
                    control={form.control}
                    name={'pdf'}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div
                            className={`rounded-lg bg-[#FAFAFA] p-[0.6rem] ${field.value && 'border border-[#9CDFAD] bg-[#E5FFE8]'}`}
                          >
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={(c) => {
                                field.onChange(c);
                              }}
                              className='data-[state=checked]:bg-[#3CBE62]'
                            />
                            <PDF className='m-auto -mt-5 w-6' />
                            <p className='mt-2 text-center text-xs text-[#999999]'>
                              Download in pdf format
                            </p>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className='flex-1'>
                  <FormField
                    control={form.control}
                    name={'csv'}
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <div
                            className={`rounded-lg bg-[#FAFAFA] p-[0.6rem] ${field.value && 'border border-[#9CDFAD] bg-[#E5FFE8]'}`}
                          >
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={(c) => {
                                field.onChange(c);
                              }}
                              disabled={true}
                              className='data-[state=checked]:bg-[#3CBE62]'
                            />
                            <CSV className='m-auto -mt-5 w-6' />
                            <p className='mt-2 text-center text-xs text-[#999999]'>
                              Download in csv format
                            </p>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className='mt-4 flex items-center justify-end gap-2 pb-14 pt-2'>
                <Button
                  type='button'
                  onClick={handleCancel}
                  variant='outline'
                  disabled={loading}
                  className='text-xs'
                >
                  {te('form.button.cancel')}
                </Button>

                <Button
                  disabled={!form.formState.isValid}
                  loading={loading}
                  type='submit'
                  className='text-xs'
                >
                  {te('form.button.export')}
                </Button>
              </div>
            </form>
          </Form>
        </Modal>
      </div>
    </div>
  );
}
