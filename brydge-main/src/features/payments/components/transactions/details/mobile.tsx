import { format } from 'date-fns';
const html2canvas = (await import('html2canvas')).default;
const jsPDF = (await import('jspdf')).default;
import { ArrowRight, Download } from 'lucide-react';
// import useSWR from 'swr';
import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';
import useSWR from 'swr';

import Clipboard from '@/assets/icons/clipboard.svg';
import { Modal } from '@/components/modal';
import Receipt from '@/components/receipt';
import { StatusIndicator } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
// import { getVendor } from '@/features/payments/api';
// import { TransactionHistory } from '@/features/payments/types';
// import { Status } from '@/features/payments/utils/transactions';
import { getVendor } from '@/features/payments/api';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useTranslations } from '@/i18n';
import { formatCurrencyWithoutSymbol } from '@/lib/currency';
import { cn, koboToNaira } from '@/lib/utils';
import { ModalProps } from '@/types';
import { Currencies } from '@/types/currency';

export default function TransactionDetailsMobile({
  isOpen,
  toggleOpen,
  transaction
}: ModalProps & {
  transaction: any;
}) {
  const t = useTranslations('payments.details');
  // const { data: vendor } = useSWR(
  //   transaction.vendor_id ? `/vendors/${transaction.vendor_id}` : null,
  //   () => getVendor(transaction.vendor_id)
  // );
  const { copyFn } = useCopyToClipboard();

  const { data: vendor } = useSWR(
    transaction?.vendor_id ? `/vendors/${transaction?.vendor_id}` : null,
    () => getVendor(transaction?.vendor_id)
  );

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

  return (
    <Modal
      open={isOpen}
      toggleModal={toggleOpen}
      fullScreen
      title={t('title')}
      containerClassName='bg-surface-primary'
    >
      <div className='flex flex-col gap-4'>
        <div className='border-b border-divider-primary pb-4'>
          <div className=''>
            <p
              className={cn(
                'text-[28px] font-semibold',
                transaction.transaction_type === 'debit'
                  ? 'text-grey-800'
                  : 'text-success'
              )}
            >
              {transaction.transaction_type === 'debit' ? '-' : '+'}{' '}
              {koboToNaira(
                transaction.transaction_type === 'debit'
                  ? transaction.source_amount
                  : transaction.destination_amount
              )}{' '}
              <span
                className={cn(
                  'text-xs',
                  transaction.transaction_type === 'debit'
                    ? 'text-grey-800'
                    : 'text-success'
                )}
              >
                {transaction.transaction_type === 'debit'
                  ? transaction.source_currency
                  : transaction.destination_currency}
              </span>
            </p>
          </div>
          {transaction.transaction_type === 'debit' &&
            transaction.purpose !== 'charge' && (
              <p className='text-xs text-grey-600'>
                -{' '}
                {formatCurrencyWithoutSymbol(
                  koboToNaira(transaction.source_amount),
                  transaction.source_currency
                )}
              </p>
            )}
        </div>
        <div className='flex flex-col gap-4 border-b border-divider-primary pb-4'>
          <div className='relative flex items-center justify-between gap-7 rounded-lg bg-white p-3'>
            <p className='text-xs text-grey-700'>{t('fields.reference')}</p>
            <div className='relative flex items-center gap-2'>
              <p className='line-clamp-1 w-fit text-[10px] text-grey-700'>
                {transaction.reference_id.slice(0, 24) + '...'}
              </p>
              <div className='w-fit'>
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
          {transaction.purpose !== 'charge' && (
            <>
              {transaction.transaction_type === 'debit' ? (
                <>
                  <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                    <div className='flex items-center justify-between'>
                      <p className='text-xs text-grey-600'>
                        {t('fields.receipt')}
                      </p>
                      <Button
                        size={'sm'}
                        variant={'ghost'}
                        onClick={handleDownloadReceipt}
                        className='flex cursor-pointer gap-2'
                      >
                        <Download
                          className='text-brand-primary'
                          width={20}
                          height={20}
                        />
                        <p className='text-xs text-grey-800'>
                          {t('fields.download_receipt')}
                        </p>
                      </Button>
                    </div>
                  </div>
                  <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                    <div className='flex items-center justify-between'>
                      <p className='text-xs text-grey-600'>
                        {t('fields.vendor')}
                      </p>
                      <p className='text-xs text-grey-800'>
                        {transaction.vendor_firstname +
                          ' ' +
                          transaction.vendor_lastname}
                      </p>
                    </div>
                    <div className='flex items-center justify-between'>
                      <p className='text-xs text-grey-600'>
                        {t('fields.account_number')}
                      </p>
                      <p className='text-xs text-grey-800'>
                        {vendor?.data?.bank_details?.account_number ||
                          vendor?.data?.mobile_money_details?.mobile_number}
                      </p>
                    </div>
                  </div>

                  <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                    <div className='flex items-center justify-between'>
                      <p className='text-xs text-grey-600'>
                        {t('fields.vendor_gets')}
                      </p>
                      <p className='text-xs text-grey-800'>
                        {formatCurrencyWithoutSymbol(
                          koboToNaira(transaction.destination_amount),
                          transaction.destination_currency
                        )}
                      </p>
                    </div>
                    <div className='flex items-center justify-between'>
                      <p className='text-xs text-grey-600'>
                        {t('fields.transaction_fee')} <br />
                        <span className='text-[10px] text-grey-400'>
                          {transaction.source_currency === Currencies.NGN &&
                            `max 50 ${transaction.source_currency}`}
                        </span>
                      </p>
                      <p className='text-xs text-grey-800'>
                        {formatCurrencyWithoutSymbol(
                          transaction.app_charges
                            ? koboToNaira(transaction.app_charges)
                            : 0,
                          transaction.source_currency as Currencies
                        )}
                      </p>
                    </div>
                    <div className='flex items-center justify-between font-semibold'>
                      <p className='text-xs'>{t('fields.total_deducted')}</p>
                      <p className='text-xs text-grey-800'>
                        {formatCurrencyWithoutSymbol(
                          (transaction.app_charge
                            ? koboToNaira(transaction.app_charge)
                            : 0) + koboToNaira(transaction.source_amount),
                          transaction.source_currency as Currencies
                        )}
                      </p>
                    </div>
                  </div>

                  <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                    <div className='flex items-center justify-between'>
                      <p className='text-xs text-grey-600'>
                        {t('fields.description')}
                      </p>
                      <p className='whitespace-pre-wrap text-xs text-grey-800'>
                        {transaction.description}
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                    <div className='flex items-center justify-between'>
                      <p className='text-xs text-grey-600'>
                        {t('fields.date')}
                      </p>
                      <p className='text-xs text-grey-800'>
                        {format(transaction.created_at, 'MMMM do, yyyy')}
                      </p>
                    </div>
                    <div className='flex items-center justify-between'>
                      <p className='text-xs text-grey-600'>
                        {t('fields.from')}
                      </p>
                      <p className='text-xs text-grey-800'>
                        {transaction.sender_account_name}
                      </p>
                    </div>
                  </div>

                  <div className='flex items-center justify-between rounded-lg bg-white p-3'>
                    <p className='text-xs text-grey-600'>
                      {t('fields.description')}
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
                <p className='text-xs text-grey-600'>{t('fields.date')}</p>
                <p className='text-xs text-grey-800'>
                  {format(transaction.created_at, 'MMMM do, yyyy')}
                </p>
              </div>
            )}
            {transaction.purpose !== 'charge' ? (
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>{t('fields.status')}</p>
                <StatusIndicator variant={transaction.transaction_status} />
              </div>
            ) : (
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>{t('fields.to')}</p>
                <p className='text-xs text-grey-800'>
                  {transaction.sender_account_name}
                </p>
              </div>
            )}
          </div>

          {transaction.purpose === 'charge' && (
            <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
              <p className='text-xs text-grey-600'>{t('fields.description')}</p>
              <p className='text-xs text-grey-800'>{transaction.description}</p>
            </div>
          )}
        </div>

        <div className='flex flex-col gap-4'>
          {transaction.purpose === 'charge' ||
          transaction.transaction_type === 'credit' ? (
            <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>{t('fields.receipt')}</p>
                <Button
                  size={'sm'}
                  variant={'ghost'}
                  onClick={() => {}}
                  className='flex cursor-pointer gap-2 !p-0'
                >
                  <Download
                    className='text-brand-primary'
                    width={20}
                    height={20}
                  />
                  <p className='text-xs text-grey-800'>
                    {t('fields.download_receipt')}
                  </p>
                </Button>
              </div>
            </div>
          ) : null}
          <Button
            variant={'outline'}
            onClick={() => {
              window.open(
                `mailto:support@brydgehq.co?subject=Transaction Issues&body=Hi, %0D%0A %0D%0AI am having an issue with the transaction %0D%0Awith reference id ${transaction.transactionReference}, %0D%0A %0D%0A.....state the issue you are having, %0D%0A %0D%0A %0D%0A Your name: %0D%0A Your Email: %0D%0A%0D%0A thank you.`,
                '_blank'
              );
            }}
            // className='flex items-center justify-between'
          >
            <p className='text-xs text-grey-800'>{t('fields.report_issue')}</p>{' '}
            <ArrowRight color='#2B2B2B' width={16} height={16} />
          </Button>
        </div>

        {/* {documentsToUpload ? (
            <UploadRequestedDocuments
              requestedDocuments={documentsToUpload}
              show={uploadRequestedDocument}
              setShow={setUploadRequestedDocument}
            />
          ) : null} */}
      </div>
    </Modal>
  );
}
