'use client';

import { CircleCheck, ChevronLeft } from 'lucide-react';
import { useParams, useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import useSWR, { mutate } from 'swr';

import { InvoiceIcon } from '@/assets/svgs';
import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useFormatter, useTranslations } from '@/i18n';
import { formatISODate, koboToNaira, shortenUUIDToSIx } from '@/lib/utils';
import { Currencies } from '@/types/currency';

import { getInvoice, updateInvoice } from '../../api';
import { UpdateInvoicePayload } from '../../api/invoice';
import { PaymentDetailsTable } from '../invoice-table/payment-details-table';
import { ItemsTable } from '../items-table';

import { InvoiceBreadcrumb } from './breadcrumb';
import { UpdateInvoice } from './edit-invoice';
import InvoiceCardDetail from './invoice-detail-card';
import { InvoicePDF } from './invoice-pdf';

type ViewInvoiceProps = {
  id: string;
};

const LoadingSkeleton = () => (
  <div className='min-h-screen bg-surface-primary max-md:bg-white'>
    <div className='flex items-center gap-2 border-b bg-surface-primary px-4 py-3 sm:hidden'>
      <div className='bg-grey-200 h-8 w-8 animate-pulse rounded-full' />
      <div className='bg-grey-200 h-4 w-32 animate-pulse rounded' />
    </div>

    <div className='sticky top-0 z-10 hidden flex-wrap items-end justify-between gap-2 border-b bg-surface-primary px-4 py-3 sm:flex sm:px-6'>
      <div className='space-y-2'>
        <div className='bg-grey-200 h-4 w-48 animate-pulse rounded' />
        <div className='bg-grey-200 h-6 w-64 animate-pulse rounded' />
      </div>
      <div className='flex items-center gap-2'>
        <div className='bg-grey-200 h-9 w-32 animate-pulse rounded' />
        <div className='bg-grey-200 h-9 w-32 animate-pulse rounded' />
      </div>
    </div>

    <div className='space-y-3 border-b px-4 py-3 sm:hidden'>
      <div className='flex items-center gap-2'>
        <div className='bg-grey-200 h-5 w-32 animate-pulse rounded' />
        <div className='bg-grey-200 h-5 w-16 animate-pulse rounded' />
      </div>
      <div className='flex items-center gap-2'>
        <div className='bg-grey-200 h-9 flex-1 animate-pulse rounded' />
        <div className='bg-grey-200 h-9 flex-1 animate-pulse rounded' />
      </div>
    </div>

    <div className='flex gap-3'>
      <div className='flex-1 space-y-6 px-4 sm:space-y-10 sm:px-6'>
        <div className='flex flex-col gap-3'>
          <div className='bg-grey-200 h-6 w-24 animate-pulse rounded' />
          <div className='grid gap-4 rounded-lg bg-surface-primary p-4 sm:grid-cols-2 sm:gap-6 sm:p-6'>
            <div className='space-y-3'>
              {[1, 2, 3].map((i) => (
                <div key={i} className='space-y-2'>
                  <div className='bg-grey-200 h-3 w-24 animate-pulse rounded' />
                  <div className='bg-grey-200 h-4 w-32 animate-pulse rounded' />
                </div>
              ))}
            </div>
            <div className='space-y-3'>
              {[1, 2, 3].map((i) => (
                <div key={i} className='space-y-2'>
                  <div className='bg-grey-200 h-3 w-24 animate-pulse rounded' />
                  <div className='bg-grey-200 h-4 w-32 animate-pulse rounded' />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className='rounded-lg bg-surface-primary p-4 sm:p-6'>
          <div className='space-y-4'>
            {[1, 2].map((i) => (
              <div key={i} className='bg-grey-200 h-24 animate-pulse rounded' />
            ))}
          </div>
        </div>
      </div>

      <div className='hidden w-[50%] items-center justify-center bg-surface-primary lg:flex lg:p-6'>
        <div className='bg-grey-200 h-[600px] w-full animate-pulse rounded-lg' />
      </div>
    </div>
  </div>
);

const ErrorState = ({
  message,
  onRetry
}: {
  message: string;
  onRetry: () => void;
}) => (
  <div className='flex min-h-screen items-center justify-center bg-surface-primary'>
    <div className='max-w-md space-y-4 rounded-lg bg-white p-6 text-center'>
      <div className='bg-error-100 mx-auto h-12 w-12 rounded-full p-3'>
        <svg
          className='h-full w-full text-error-primary'
          fill='none'
          viewBox='0 0 24 24'
          stroke='currentColor'
        >
          <path
            strokeLinecap='round'
            strokeLinejoin='round'
            strokeWidth={2}
            d='M6 18L18 6M6 6l12 12'
          />
        </svg>
      </div>
      <h3 className='text-lg font-semibold text-grey-800'>
        Failed to load invoice
      </h3>
      <p className='text-sm text-grey-600'>{message}</p>
      <Button onClick={onRetry} variant='default'>
        Try Again
      </Button>
    </div>
  </div>
);

export const ViewInvoice: React.FC<ViewInvoiceProps> = () => {
  const params = useParams();
  const id = params.id as string;

  const t = useTranslations('invoices.invoice_detail');
  const format = useFormatter();
  const router = useRouter();

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [openedViaQuery, setOpenedViaQuery] = useState(false);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [markingAsPaid, setMarkingAsPaid] = useState(false);

  const { data, error, isLoading } = useSWR(id ? `/invoices/${id}` : null, () =>
    getInvoice(id)
  );

  const handleMarkAsPaid = async () => {
    if (!data?.data) return;

    setMarkingAsPaid(true);
    try {
      const invoice = data.data;

      const updatePayload: UpdateInvoicePayload = {
        id: invoice.id,
        status: 'paid',
        description: invoice.description || '',
        due_date: invoice.due_date,
        issued_date: invoice.issued_date,
        discount: invoice.discount || 0,
        discount_type: invoice.discount_type || 'fixed',
        currency: invoice.currency,
        sub_total: invoice.sub_total,
        total_taxes: invoice.total_taxes,
        total_amount: invoice.total_amount,
        invoice_items: invoice.invoice_items.map((item: any) => ({
          ...(item.id && { id: item.id }),
          item: item.item,
          quantity: item.quantity,
          unit_price: item.unit_price
        })),
        applied_taxes: invoice.applied_taxes.map((tax: any) => ({
          tax_title: tax.tax_title,
          tax_type: tax.tax_type,
          tax_rate: tax.tax_rate
        }))
      };

      const res = await updateInvoice(updatePayload);

      mutate(`/invoices/${id}`);
      mutate(`/invoices/business/${invoice.business_id}`);
      mutate(`/invoices/overview/${invoice.business_id}`);

      toast.success(res.message || 'Invoice marked as paid successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to mark invoice as paid');
    } finally {
      setMarkingAsPaid(false);
    }
  };

  const searchParams = useSearchParams();
  const shouldEdit = searchParams.get('edit') === '1';
  const shouldDownload = searchParams.get('download') === '1';
  const from = searchParams.get('from');

  useEffect(() => {
    if (shouldEdit && data?.data) {
      if (from === 'list') setOpenedViaQuery(true);
      setEditModalOpen(true);
    }
  }, [shouldEdit, from, data?.data]);

  useEffect(() => {
    if (openedViaQuery && !editModalOpen && shouldEdit && from === 'list') {
      router.push('/invoices');
    }
  }, [editModalOpen, shouldEdit, openedViaQuery, from, router]);

  const handleDownloadComplete = () => {
    if (from === 'download-multiple') {
      setTimeout(() => {
        window.close();
      }, 1500);
    } else if (from === 'list') {
      router.push('/invoices');
    }
  };

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error || !data?.data) {
    return (
      <ErrorState
        message={error?.message || 'Invoice not found'}
        onRetry={() => mutate(`/invoices/${id}`)}
      />
    );
  }

  const isPaid = data.data.status === 'paid';

  const getDiscountAmount = () => {
    if (!data.data.discount) return 0;

    const discount = data.data.discount;
    const discountType = data.data.discount_type;
    const subtotal = koboToNaira(data.data.sub_total);

    if (discountType === 'percent') {
      return (discount / 100) * subtotal;
    } else {
      return discount;
    }
  };

  return (
    <div className='min-h-screen bg-surface-primary max-md:bg-white'>
      {shouldDownload && (
        <div className='hidden'>
          <InvoicePDF
            invoice={data.data}
            variant='icon'
            auto
            onDownload={handleDownloadComplete}
          />
        </div>
      )}
      <div className='flex items-center gap-2 border-b bg-surface-primary px-4 py-3 sm:hidden'>
        <button
          onClick={() => router.back()}
          className='flex h-8 w-8 items-center justify-center rounded-full hover:bg-surface-navigation'
        >
          <ChevronLeft className='h-5 w-5' />
        </button>
        <p className='text-sm font-medium'>Invoice Details</p>
      </div>

      <div className='sticky top-0 z-10 hidden flex-wrap items-end justify-between gap-2 border-b bg-surface-primary px-4 py-3 sm:flex sm:px-6'>
        <div className='space-y-1'>
          <InvoiceBreadcrumb id={shortenUUIDToSIx(id)} />

          <div className='flex items-center gap-4'>
            <h2 className='whitespace-nowrap text-xl font-semibold text-grey-800'>
              <span>Invoice</span>
              <span className='text-grey-500'> {shortenUUIDToSIx(id)}</span>
            </h2>
            <span
              className={`rounded-[3px] px-2 py-1 text-[8px] font-semibold uppercase ${isPaid ? 'bg-brand-bg text-brand-primary' : 'bg-warning-200 text-warning-600'}`}
            >
              {data.data.status}
            </span>
          </div>
        </div>

        <div className='flex items-center gap-2'>
          {!isPaid && (
            <Button
              variant='outline'
              className='px-2 py-1'
              onClick={handleMarkAsPaid}
              disabled={markingAsPaid}
              loading={markingAsPaid}
            >
              <span className='text-grey-800'>Mark as paid</span>
              <CircleCheck className='h-4 w-4 text-grey-800' />
            </Button>
          )}
          <Button
            variant='outline'
            className='text-sm sm:text-base lg:hidden'
            onClick={() => setInvoiceModalOpen(true)}
          >
            <InvoiceIcon />
            <span>View Invoice</span>
          </Button>
          <InvoicePDF
            invoice={data.data}
            variant='icon'
            auto={false}
            onDownload={handleDownloadComplete}
          />
        </div>
      </div>

      <div className='space-y-3 border-b px-4 py-3 sm:hidden'>
        <div className='flex items-center gap-2'>
          <h2 className='text-base font-semibold text-grey-800'>
            Invoice {shortenUUIDToSIx(id)}
          </h2>
          <span
            className={`rounded-[3px] px-2 py-1 text-[10px] font-semibold uppercase ${isPaid ? 'bg-brand-bg text-brand-primary' : 'bg-warning-200 text-warning-600'}`}
          >
            {data.data.status}
          </span>
        </div>
        <div className='flex items-center gap-2'>
          {!isPaid && (
            <Button
              variant='outline'
              className='flex-1'
              onClick={handleMarkAsPaid}
              disabled={markingAsPaid}
              loading={markingAsPaid}
            >
              <span className='text-grey-800'>Mark as paid</span>
              <CircleCheck className='h-4 w-4 text-grey-800' />
            </Button>
          )}
          <Button
            variant='outline'
            className={!isPaid ? 'flex-1' : 'w-full'}
            onClick={() => setInvoiceModalOpen(true)}
          >
            <InvoiceIcon />
            <span>View Invoice</span>
          </Button>
        </div>
      </div>

      <div className='flex gap-3'>
        <div className='flex-1 space-y-6 px-4 sm:space-y-10 sm:px-6'>
          <div className='flex flex-col gap-3'>
            <h4 className='px-4 pt-4 text-base font-semibold text-grey-800 sm:px-6'>
              Summary
            </h4>
            <div className='grid gap-4 rounded-lg bg-surface-primary p-4 sm:grid-cols-2 sm:gap-6 sm:p-6'>
              <div className='space-y-3'>
                <div className='flex flex-col gap-1'>
                  <span className='text-xs font-normal text-grey-600'>
                    Invoice number
                  </span>
                  <span className='sm:text-md text-sm font-medium text-grey-700'>
                    {shortenUUIDToSIx(data.data.id)}
                  </span>
                </div>
                <div className='flex flex-col gap-1'>
                  <span className='text-xs font-normal text-grey-600'>
                    {t('due_on')}:
                  </span>
                  <span className='sm:text-md text-sm font-medium text-grey-700'>
                    {formatISODate(data.data.due_date)}
                  </span>
                </div>
                <div className='flex flex-col gap-1'>
                  <span className='text-xs font-normal text-grey-600'>
                    Billing Currency:
                  </span>
                  <span className='sm:text-md text-sm font-medium text-grey-700'>
                    {data.data.currency}
                  </span>
                </div>
              </div>

              <div className='space-y-3'>
                <div className='flex flex-col gap-1'>
                  <span className='sm:text-md text-xs font-normal text-grey-600'>
                    Invoice Sent to
                  </span>
                  <span className='sm:text-md text-xs font-medium text-brand-primary'>
                    {data.data.customer.name}
                  </span>
                </div>
                <div className='flex flex-col gap-1'>
                  <span className='text-xs font-normal text-grey-600'>
                    Invoice created
                  </span>
                  <span className='sm:text-md text-sm font-medium text-grey-700'>
                    {formatISODate(data.data.issued_date)}
                  </span>
                </div>
                <div className='flex flex-col gap-1'>
                  <span className='text-xs font-normal text-grey-600'>
                    Total Amount Due
                  </span>
                  <span className='sm:text-md text-sm font-medium text-grey-700'>
                    {format.number(koboToNaira(data.data.total_amount), {
                      currency: Currencies.NGN,
                      currencyDisplay: 'narrowSymbol',
                      style: 'currency'
                    })}
                  </span>
                </div>
              </div>
            </div>

            {data.data.description && (
              <div className='rounded-lg bg-surface-primary p-4 sm:p-6'>
                <h4 className='mb-2 text-sm font-semibold text-grey-800'>
                  Description
                </h4>
                <p className='text-sm text-grey-700'>{data.data.description}</p>
              </div>
            )}
          </div>

          <>
            <h4 className='mb-2 px-4 text-base font-semibold text-grey-800 sm:hidden sm:p-6'>
              Item Details
            </h4>
            <div className='rounded-lg p-4 max-md:bg-surface-primary sm:p-6'>
              <div className='space-y-4 sm:hidden'>
                {data.data.invoice_items.map((item, index) => (
                  <div key={index} className='space-y-3'>
                    <div className='flex items-center justify-between'>
                      <span className='text-xs font-medium text-grey-600'>
                        S/N: {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <div className='space-y-2'>
                      <div>
                        <p className='text-xs font-medium text-grey-600'>
                          Description
                        </p>
                        <p className='mt-1 text-sm font-medium text-grey-800'>
                          {item.item}
                        </p>
                      </div>

                      <div className='grid grid-cols-3 gap-4'>
                        <div>
                          <p className='text-xs font-medium text-grey-600'>
                            Unit price
                          </p>
                          <p className='mt-1 text-sm font-medium text-grey-800'>
                            {format.number(koboToNaira(item.unit_price), {
                              currency: Currencies.NGN,
                              currencyDisplay: 'narrowSymbol',
                              style: 'currency'
                            })}
                          </p>
                        </div>

                        <div className='flex flex-col items-center'>
                          <p className='text-xs font-medium text-grey-600'>
                            Quantity
                          </p>
                          <p className='mt-1 text-sm font-medium text-grey-800'>
                            {item.quantity}
                          </p>
                        </div>

                        <div>
                          <p className='text-xs font-medium text-grey-600'>
                            Amount
                          </p>
                          <p className='mt-1 text-sm font-medium text-grey-800'>
                            {format.number(
                              koboToNaira(item.unit_price * item.quantity),
                              {
                                currency: Currencies.NGN,
                                currencyDisplay: 'narrowSymbol',
                                style: 'currency'
                              }
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    {index < data.data.invoice_items.length - 1 && (
                      <div className='border-b border-divider-secondary pt-1' />
                    )}
                  </div>
                ))}
              </div>

              <div className='hidden sm:block'>
                <ItemsTable
                  items={data.data.invoice_items}
                  taxAmount={
                    data.data.applied_taxes?.reduce(
                      (sum, tax) =>
                        sum +
                        (tax.tax_type === 'percent'
                          ? (tax.tax_rate / 100) *
                            koboToNaira(data.data.sub_total)
                          : koboToNaira(tax.tax_rate)),
                      0
                    ) || 0
                  }
                  discountAmount={getDiscountAmount()}
                  totalAmount={koboToNaira(data.data.total_amount)}
                />
              </div>
            </div>
          </>

          {data.data.invoice_items && data.data.invoice_items.length > 0 && (
            <div className='rounded-lg bg-surface-primary p-4 sm:p-6'>
              <h4 className='mb-4 text-base font-semibold text-grey-800 sm:hidden'>
                Payments
              </h4>

              <div className='space-y-3 text-center sm:hidden'>
                No payments made yet
              </div>

              <div className='hidden sm:block'>
                <PaymentDetailsTable
                  items={data.data.invoice_items}
                  invoiceCreatedAt={data.data.created_at}
                />
              </div>
            </div>
          )}
        </div>

        <div className='hidden w-[50%] items-center justify-center bg-surface-primary lg:flex lg:p-6'>
          <InvoiceCardDetail
            id={data.data.id.slice(0, 6)}
            name={data.data.customer.name}
            billedTo={[
              {
                name: data.data.customer.name,
                email: data.data.customer.email,
                phone: data.data.customer.mobile_number
              }
            ]}
            biller={[
              {
                name: data.data.business_details.name,
                email: data.data.user_details.email,
                phone: data.data.user_details.contact
              }
            ]}
            invoiceDetails={[
              {
                number: data.data.invoice_number,
                rate: data.data.rate || '',
                date: formatISODate(data.data.issued_date),
                dueDate: formatISODate(data.data.due_date),
                terms: data.data.terms
              }
            ]}
            invoiceItems={data.data.invoice_items.map((item) => ({
              code: item.code,
              project: item.project_name || item.item,
              unit_type: item.unit_type,
              unit_price: koboToNaira(item.unit_price),
              quantity: item.quantity
            }))}
            currency='₦'
            totalAmount={koboToNaira(data.data.total_amount)}
            tax={data.data.applied_taxes?.reduce(
              (sum, tax) =>
                sum +
                (tax.tax_type === 'percent'
                  ? (tax.tax_rate / 100) * koboToNaira(data.data.sub_total)
                  : koboToNaira(tax.tax_rate)),
              0
            )}
            discount={getDiscountAmount()}
            paymentInfo={{
              accountNumber: data.data.payment_info?.account_number || '',
              bankName: data.data.payment_info?.bank_name || ''
            }}
            paymentMemo={data.data.description || data.data.payment_memo}
          />
        </div>
      </div>

      <Modal
        open={editModalOpen}
        toggleModal={setEditModalOpen}
        title='Edit Invoice'
        fullScreen
        autoClose={false}
      >
        <UpdateInvoice id={id} onClose={() => setEditModalOpen(false)} />
      </Modal>

      <Modal
        open={invoiceModalOpen}
        toggleModal={setInvoiceModalOpen}
        title='Invoice'
        fullScreen
        autoClose={false}
      >
        <InvoiceCardDetail
          id={data.data.id.slice(0, 6)}
          name={data.data.customer.name}
          billedTo={[
            {
              name: data.data.customer.name,
              email: data.data.customer.email,
              phone: data.data.customer.mobile_number
            }
          ]}
          biller={[
            {
              name: data.data.business_details.name,
              email: data.data.user_details.email,
              phone: data.data.user_details.contact
            }
          ]}
          invoiceDetails={[
            {
              number: data.data.invoice_number,
              rate: data.data.rate || '',
              date: formatISODate(data.data.issued_date),
              dueDate: formatISODate(data.data.due_date),
              terms: data.data.terms
            }
          ]}
          invoiceItems={data.data.invoice_items.map((item) => ({
            code: item.code,
            project: item.project_name || item.item,
            unit_type: item.unit_type,
            unit_price: koboToNaira(item.unit_price),
            quantity: item.quantity
          }))}
          currency='₦'
          totalAmount={koboToNaira(data.data.total_amount)}
          tax={data.data.applied_taxes?.reduce(
            (sum, tax) =>
              sum +
              (tax.tax_type === 'percent'
                ? (tax.tax_rate / 100) * koboToNaira(data.data.sub_total)
                : koboToNaira(tax.tax_rate)),
            0
          )}
          discount={getDiscountAmount()}
          paymentInfo={{
            accountNumber: data.data.payment_info?.account_number || '',
            bankName: data.data.payment_info?.bank_name || ''
          }}
          paymentMemo={data.data.description || data.data.payment_memo}
        />
      </Modal>
    </div>
  );
};
