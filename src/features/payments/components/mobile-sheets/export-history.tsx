const html2canvas = (await import('html2canvas')).default;
const jsPDF = (await import('jspdf')).default;
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, X } from 'lucide-react';
import { useState, useTransition } from 'react';
import { createRoot } from 'react-dom/client';
import { useForm } from 'react-hook-form';

import CalendarIcon from '@/assets/icons/trailicon.svg';
import { BottomSheet } from '@/components/bottom-sheet';
import { DatePicker } from '@/components/date-picker';
import StatementOfAccount from '@/components/statement-of-account';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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

type ExportFormat = 'pdf' | 'csv' | 'date' | 'date.to' | 'date.from';

const exportFormats = (
  i18n: TFunction<'payments.export'>
): { label: string; value: ExportFormat }[] => [
  {
    label: i18n('formats.pdf'),
    value: 'pdf'
  },
  {
    label: i18n('formats.csv'),
    value: 'csv'
  }
];

export default function ExportHistoryMobileSheet() {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, startTransition] = useTransition();
  const format = useFormatter();

  const business = useBusiness((state) => state.business);

  const t = useTranslations('payments.export');
  const te = useTranslations('payments.export');

  const closeSheet = () => {
    setIsOpen(false);
  };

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
        const res = await getBusinessTransactions(
          business.id,
          'all',
          1,
          10000000,
          data.date.from,
          data.date.to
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
      } catch (error) {
        console.error('PDF generation error:', error);
      }
    });
  }

  return (
    <Form {...form}>
      <BottomSheet
        isOpen={isOpen}
        toggleClose={(v) => setIsOpen(v)}
        trigger={
          <Button
            variant='outline'
            className='flex w-full items-center gap-2 border-[0.5px] border-divider-secondary bg-surface-navigation text-brand-dark'
          >
            <p className='font-semibold'>{t('title')}</p>
            <Upload />
          </Button>
        }
        header={
          <div className='flex w-full'>
            <Button onClick={closeSheet} size='icon' variant='ghost'>
              <X size={20} />
            </Button>
            <div className='flex flex-1 justify-center'>
              <p className='font-semibold'>{t('title')}</p>
            </div>
          </div>
        }
        footer={
          <></>
          // <Button
          //   onClick={closeSheet}
          //   disabled={!form.formState.isValid}
          //   loading={loading}
          //   type='submit'
          // >
          //   {t('title')}
          // </Button>
        }
      >
        <form onSubmit={form.handleSubmit(handleSubmit)} className='w-full'>
          <div>
            <div className='flex flex-col gap-4'>
              <p className='text-xs'>{te('form.date.title')}</p>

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

              {exportFormats(t).map((option, index) => (
                <FormField
                  key={index}
                  control={form.control}
                  name={option.value}
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div
                          key={option.value}
                          className='flex items-center justify-between rounded-lg border border-divider-secondary bg-white p-4'
                        >
                          <p className='text-sm font-medium'>{option.label}</p>
                          <Checkbox
                            checked={Boolean(field.value)}
                            onCheckedChange={(c) => {
                              field.onChange(c);
                            }}
                            disabled={option.value == 'csv'}
                            className='data-[state=checked]:bg-[#3CBE62]'
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
              <Separator className='mt-5' />
              <Button
                disabled={!form.formState.isValid}
                loading={loading}
                type='submit'
                className='mt-4 w-full'
              >
                {t('title')}
              </Button>
            </div>
          </div>
        </form>
      </BottomSheet>
    </Form>
  );
}
