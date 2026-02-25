import { format } from 'date-fns';
const html2canvas = (await import('html2canvas')).default;
const jsPDF = (await import('jspdf')).default;
import { ArrowRightIcon, Download, Ellipsis, X } from 'lucide-react';
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';
import useSWR from 'swr';

import Clipboard from '@/assets/icons/clipboard.svg';
import EmailIcon from '@/assets/icons/dashboard/email.svg';
import Whatsapp from '@/assets/icons/dashboard/whatsapp.svg';
import Receipt from '@/components/receipt';
import { StatusIndicator } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { getVendor } from '@/features/payments/api';
// import { TransactionHistory } from '@/features/payments/types';
// import { TransactionType } from '@/features/payments/types/enums';
// import { Status } from '@/features/payments/utils/transactions';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { formatCurrencyWithoutSymbol } from '@/lib/currency';
import { koboToNaira } from '@/lib/utils';
import { ModalProps } from '@/types';
import { Currencies } from '@/types/currency';
const actionOptionsList = (i18n: TFunction<'payments.details.fields'>) => [
  { name: i18n('send_money'), value: 'SEND_MONEY' },
  { name: i18n('add_customer'), value: 'ADD_CUSTOMER' }
];

export default function TransactionDetailsSlideOver({
  isOpen,
  toggleOpen,
  transaction
}: ModalProps & {
  transaction: any;
}) {
  const [, setPayoutModal] = useState(false);
  const [, setAddCustomerModal] = useState(false);
  const [, setUploadRequestedDocument] = useState(false);
  const [, setIsActionsTabOpen] = useState<boolean>(false);
  const [, setOption] = useState<string>('');
  const t = useTranslations('payments.details.fields');
  const { copyFn } = useCopyToClipboard();
  const handleOptionChange = (option: string) => {
    setOption(option);

    setIsActionsTabOpen(false);
    switch (option) {
      case 'SEND_MONEY':
        setPayoutModal(true);
        break;
      case 'ADD_CUSTOMER':
        setAddCustomerModal(true);
        break;
      default:
        break;
    }
  };

  const documentsToUpload = transaction?.requestedDocuments?.filter(
    (item) => !item.documentId
  );
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const handleDownloadReceipt = async () => {
    try {
      const tempContainer = document.createElement('div');
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.style.width = '700px';
      document.body.appendChild(tempContainer);

      const root = createRoot(tempContainer);
      root.render(<Receipt transaction={transaction} />);

      await new Promise((resolve) => setTimeout(resolve, 200));

      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true
      });
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

      pdf.save(`invoice_${'invoiceId'}.pdf`);

      root.unmount();
      document.body.removeChild(tempContainer);
    } catch (err) {
      console.error('Error generating PDF:', err);
      toast.error('Failed to download payment receipt. Please try again.');
    }
  };

  const { data: vendor } = useSWR(
    transaction?.vendor_id ? `/vendors/${transaction?.vendor_id}` : null,
    () => getVendor(transaction?.vendor_id)
  );

  return isOpen ? (
    <div className='absolute right-6 top-[70px] z-[10] w-[376px] animate-fade-in-up rounded-2xl rounded-tr-[4px] bg-surface-primary shadow-[0px_0px_0px_1px_#EBEBEB,0px_2px_8px_rgba(164,172,185,0.24)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_2px_8px_rgba(0,0,0,0.35)]'>
      {/* {isLoading ? (
        <TransactionDetailsSkeleton />
      ) : transaction ? ( */}
      <>
        <div className='flex w-full items-center justify-between border-b border-b-divider-primary p-4 pl-5'>
          <p className='text-xxs uppercase tracking-[1.4px] text-grey-500'>
            {transaction.purpose === 'charge'
              ? t('charges')
              : t('bank_transfer')}
          </p>
          <div className='cursor-pointer'>
            <X
              onClick={() => {
                setIsActionsTabOpen(false);
                toggleOpen(false);
              }}
              width={16}
              height={16}
            />
          </div>
        </div>
        <ScrollArea className='space-y-4 p-5 pt-0'>
          <div className='border-b border-divider-primary pb-4'>
            <div className=''>
              <p
                className={`text-[28px] font-semibold ${
                  transaction.transaction_type === 'debit'
                    ? 'text-grey-800'
                    : 'text-success'
                }`}
              >
                {transaction.transaction_type === 'debit' ? '-' : '+'}{' '}
                {koboToNaira(
                  transaction.transaction_type === 'debit'
                    ? transaction.source_amount
                    : transaction.destination_amount
                )}{' '}
                <span
                  className={`text-xs ${
                    transaction.transaction_type === 'debit'
                      ? 'text-grey-800'
                      : 'text-success'
                  }`}
                >
                  {transaction.transaction_type === 'debit'
                    ? transaction.source_currency.toUpperCase()
                    : transaction.destination_currency.toUpperCase()}
                </span>
              </p>
            </div>
            {transaction.transaction_type === 'debit' &&
              transaction.purpose !== 'charge' && (
                <p className='text-xs text-grey-700'>
                  -{' '}
                  {formatCurrencyWithoutSymbol(
                    transaction.source_amount,
                    transaction.source_currency as Currencies
                  )}
                </p>
              )}
          </div>
          <div className='space-y-4 border-b border-divider-primary py-4'>
            <div className='relative flex items-center justify-between gap-10 rounded-lg bg-white p-3'>
              <p className='text-xs text-grey-700'>{t('reference')}</p>
              <div className='relative flex items-center gap-2'>
                <p className='line-clamp-1 text-xxs text-grey-700'>
                  {transaction.reference_id.slice(0, 24) + '...'}
                </p>
                <Button
                  onClick={() =>
                    copyFn(
                      transaction.reference_id,
                      'Reference copied successfully'
                    )
                  }
                  size='sm'
                  variant='ghost'
                  className='w-fit'
                >
                  <Clipboard className='text-brand-primary' />
                </Button>
              </div>
            </div>
          </div>
          <div className='space-y-4 border-b border-divider-primary py-4'>
            {transaction.purpose !== 'charge' && (
              <>
                {transaction.transaction_type === 'debit' ? (
                  <>
                    <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                      <div className='flex items-center justify-between'>
                        <p className='text-xs text-grey-700'>{t('vendor')}</p>
                        <p className='text-xs text-grey-800'>
                          {transaction.vendor_firstname +
                            ' ' +
                            transaction.vendor_lastname}
                        </p>
                      </div>
                      <div className='flex items-center justify-between'>
                        <p className='text-xs text-grey-700'>
                          {t('account_number')}
                        </p>
                        <p className='text-xs text-grey-800'>
                          {vendor?.data?.bank_details?.account_number ||
                            vendor?.data?.mobile_money_details?.mobile_number}
                        </p>
                      </div>
                      {/* <div className="flex items-center justify-between">
                          <p size={"xsmall"} className="text-grey-700">
                            Bank
                          </p>
                          <p size={"xsmall"} className="text-grey-800">
                            {transaction.name}
                          </p>
                        </div> */}
                    </div>

                    <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                      <div className='flex items-center justify-between'>
                        <p className='text-xs text-grey-700'>
                          {t('vendor_gets')}
                        </p>
                        <p className='text-xs text-grey-800'>
                          {formatCurrencyWithoutSymbol(
                            koboToNaira(transaction.destination_amount),
                            transaction.destination_currency as Currencies
                          )}
                        </p>
                      </div>
                      {transaction.destination_currency === Currencies.NGN ? (
                        <div className='flex items-center justify-between'>
                          <p className='text-xs text-grey-700'>
                            {t('transaction_fee')} <br />
                            <span className='text-[10px] text-grey-400'>
                              {transaction.destination_currency ===
                                Currencies.NGN &&
                                `max 50 ${transaction.destination_currency}`}
                            </span>
                          </p>
                          <p className='text-xs text-grey-800'>
                            {formatCurrencyWithoutSymbol(
                              transaction.app_charge
                                ? koboToNaira(transaction.app_charge)
                                : 0,
                              transaction.destination_currency as Currencies
                            )}
                          </p>
                        </div>
                      ) : null}
                      <div className='flex items-center justify-between font-semibold'>
                        <p className='text-xs text-grey-700'>
                          {t('total_deducted')}
                        </p>
                        <p className='text-xs text-grey-800'>
                          {formatCurrencyWithoutSymbol(
                            (transaction.app_charge
                              ? koboToNaira(transaction.app_charge)
                              : 0) +
                              koboToNaira(
                                transaction.transaction_type === 'debit'
                                  ? transaction.source_amount
                                  : transaction.destination_amount
                              ),
                            transaction.transaction_type === 'debit'
                              ? transaction.source_currency.toUpperCase()
                              : (transaction.destination_currency.toUpperCase() as Currencies)
                          )}
                        </p>
                      </div>
                    </div>

                    <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                      <div className='flex items-center justify-between'>
                        <p className='text-xs text-grey-700'>
                          {t('description')}
                        </p>
                        <p className='line-clamp-1 text-xs text-grey-800'>
                          {transaction.description}
                        </p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                      <div className='flex items-center justify-between'>
                        <p className='text-xs text-grey-700'>{t('date')}</p>
                        <p className='text-xs text-grey-800'>
                          {format(
                            transaction.created_at,
                            'MMMM do, yyyy, h:mm a'
                          )}
                        </p>
                      </div>
                      <div className='flex items-center justify-between'>
                        <p className='text-xs text-grey-700'>From</p>
                        <p className='text-xs text-grey-800'>
                          {transaction.sender_account_name}
                        </p>
                      </div>
                      {/* <div className="flex items-center justify-between">
                          <p size={"xsmall"} className="text-grey-700">
                            Bank
                          </p>
                          <p size={"xsmall"} className="text-grey-800">
                            {transaction.name}
                          </p>
                        </div> */}
                    </div>

                    <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                      <p className='text-xs text-grey-700'>
                        {t('description')}
                      </p>
                      <p className='text-xs text-grey-800'>
                        {transaction.description}
                      </p>
                    </div>
                  </>
                )}
              </>
            )}

            <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
              {transaction.transaction_type === 'debit' && (
                <div className='flex items-center justify-between'>
                  <p className='text-xs text-grey-700'>{t('date')}</p>
                  <p className='text-xs text-grey-800'>
                    {format(transaction.created_at, 'MMMM do, yyyy, h:mm a')}
                  </p>
                </div>
              )}
              {transaction.purpose !== 'charge' ? (
                <>
                  <div className='flex items-center justify-between'>
                    <p className='text-xs text-grey-700'>{t('status')}</p>
                    <StatusIndicator variant={transaction.transaction_status} />
                  </div>
                  {transaction.purpose ? (
                    <div className='flex items-center justify-between'>
                      <p className='text-xs text-grey-700'>{t('reason')}</p>
                      <p className='text-xs text-grey-800'>
                        {transaction.purpose}
                      </p>
                    </div>
                  ) : null}
                </>
              ) : (
                <div className='flex items-center justify-between'>
                  <p className='text-xs text-grey-700'>{t('to')}</p>
                  <p className='text-xs text-grey-800'>
                    {transaction.sender_account_name}
                  </p>
                </div>
              )}
            </div>

            {transaction.purpose === 'charge' && (
              <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                <p className='text-xs text-grey-700'>{t('description')}</p>
                <p className='text-xs text-grey-800'>
                  {transaction.description}
                </p>
              </div>
            )}

            {documentsToUpload?.length ? (
              <div className='flex flex-col gap-2'>
                <p className='text-xs text-grey-700'>{t('requested_docs')}</p>

                <Button
                  onClick={() => setUploadRequestedDocument(true)}
                  className='w-full justify-between'
                >
                  <p className='text-xs text-grey-800'>
                    {t('upload_requested_docs')}
                  </p>
                  <ArrowRightIcon color='#2B2B2B' width={16} height={16} />
                </Button>
              </div>
            ) : null}
          </div>

          <div className='relative'>
            <p className='py-4 text-xs text-grey-500'>{t('more_actions')}</p>
            <Button
              onClick={() => setIsReportModalOpen(true)}
              variant={'outline'}
              className='w-full justify-between'
            >
              <p className='text-xs text-grey-800'>{t('report_issue')}</p>
              <ArrowRightIcon color='#2B2B2B' width={16} height={16} />
            </Button>
            {isReportModalOpen && (
              <div className='absolute left-0 top-[100%] z-50'>
                <div className='flex flex-col gap-1 rounded-xl bg-white shadow-lg'>
                  <Button
                    onClick={() => {
                      const link = `mailto:support@brydgehq.co?subject=Transaction Issues&body=Hi,%0D%0A%0D%0AI am having an issue with the transaction with reference id ${transaction.transactionReference},%0D%0A.....state the issue you are having,%0D%0A%0D%0AYour name:%0D%0AYour Email:%0D%0A%0D%0A thank you.`;
                      window.open(link, '_blank');
                    }}
                    className='flex w-full items-center gap-4 py-2 pl-4 pr-8'
                    variant='ghost'
                  >
                    <EmailIcon />
                    <span>Send an email</span>
                  </Button>
                  <Button
                    onClick={() => {
                      const whatsappLink = `https://wa.me/23487079650351?text=Hi,`;
                      window.open(whatsappLink, '_blank');
                    }}
                    variant='ghost'
                    className='flex w-full items-center gap-4 py-2 pl-4 pr-8 text-grey-800'
                  >
                    <Whatsapp />
                    Use WhatsApp
                  </Button>
                </div>
              </div>
            )}
          </div>
          {transaction.purpose !== 'charge' &&
            transaction.transaction_type !== 'credit' && (
              <div className='flex w-full items-center justify-between pt-3'>
                <Button
                  size={'sm'}
                  variant={'ghost'}
                  onClick={handleDownloadReceipt}
                  className='flex cursor-pointer gap-2'
                >
                  <Download className='h-5 w-5 text-brand-primary' />
                  <p className='text-xs text-grey-800'>
                    {t('download_receipt')}
                  </p>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button size={'sm'} variant={'ghost'} onClick={() => {}}>
                      <Ellipsis width={16} height={16} />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    className='w-auto min-w-40 rounded-lg border-[0.5px] border-divider-primary/50 shadow-xl'
                    align='end'
                  >
                    <DropdownMenuGroup className='flex flex-col items-start'>
                      {actionOptionsList(t).map((item, index) => (
                        <Button
                          onClick={() => handleOptionChange(item.value)}
                          key={index}
                          variant='ghost'
                          className='w-full justify-start text-start'
                        >
                          <p className='text-xs text-grey-700'>{item.name}</p>
                        </Button>
                      ))}
                    </DropdownMenuGroup>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}
        </ScrollArea>
      </>
    </div>
  ) : null;
}
