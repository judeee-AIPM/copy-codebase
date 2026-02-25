import React from 'react';

export interface InvoiceCardType {
  name?: string;
  flag?: React.ReactNode;
  amount?: number;
  biller?: Array<{
    address: string;
    name: string;
    email: string;
    phone: string;
  }>;
  billedTo?: Array<{
    address: string;
    name: string;
    email: string;
    phone: string;
  }>;
  invoiceDetails?: Array<{
    number: string;
    rate: string;
    date: string;
    terms?: string;
  }>;
  invoiceItems?: Array<{
    code: string;
    project: string;
    unit_type: string;
    hs_code?: string;
    unit_price: number;
    quantity: number;
  }>;
  currency?: string;
  date?: string;
  totalAmount?: number;
  consignmentAmount?: number;
}

const InvoiceCard = ({
  name,
  amount,
  date,
  flag,
  biller,
  billedTo,
  invoiceDetails,
  invoiceItems,
  currency,
  totalAmount
}: InvoiceCardType) => {
  const calculatedSubtotal =
    invoiceItems?.reduce((sum, item) => {
      return sum + item.unit_price * item.quantity;
    }, 0) || 0;

  return (
    <div className='my-10 flex w-full flex-col gap-8 rounded-2xl bg-card p-6 sm:p-10 lg:my-16'>
      <h6 className='text-base font-medium text-foreground sm:text-lg'>
        You received an invoice from{' '}
        <span className='font-semibold'>{name}</span>
      </h6>
      <div className='flex flex-col items-start rounded-xl bg-surface-primary p-6 sm:p-8'>
        <p className='text-sm text-grey-700 sm:text-base'>You will send</p>
        <div className='flex items-center gap-2'>
          <p className='text-xl font-semibold text-foreground sm:text-2xl'>
            {amount?.toLocaleString()}
          </p>
          {flag}
          <p className='text-xs font-semibold text-foreground sm:text-sm'>
            {currency}
          </p>
        </div>
      </div>
      <div className='space-y-6 rounded-xl bg-card p-6 shadow-sm sm:p-10'>
        <p className='text-lg font-semibold text-foreground sm:text-2xl'>
          Invoice
        </p>

        <div className='grid grid-cols-1 gap-6 text-sm sm:grid-cols-2 sm:gap-4 sm:text-base lg:grid-cols-3'>
          <div className='min-w-0 break-words'>
            <p className='mb-1 text-base font-semibold text-foreground sm:text-lg'>
              From
            </p>
            <p className='truncate font-medium'>{biller?.[0]?.name}</p>
            {biller?.[0]?.address && (
              <p className='break-words text-xs text-grey-700'>
                {biller[0].address}
              </p>
            )}
            <p className='truncate text-xs text-grey-700'>
              {biller?.[0]?.email}
            </p>
            <p className='text-xs text-grey-700'>{biller?.[0]?.phone}</p>
          </div>

          <div className='min-w-0 break-words'>
            <p className='mb-1 text-base font-semibold text-foreground sm:text-lg'>
              Billed To
            </p>
            <p className='truncate font-medium'>{billedTo?.[0]?.name}</p>
            {billedTo?.[0]?.address && (
              <p className='break-words text-xs text-grey-700'>
                {billedTo[0].address}
              </p>
            )}
            <p className='truncate text-xs text-grey-700'>
              {billedTo?.[0]?.email}
            </p>
            <p className='text-xs text-grey-700'>{billedTo?.[0]?.phone}</p>
          </div>

          <div className='min-w-0 break-words'>
            <p className='mb-1 text-base font-semibold text-foreground sm:text-lg'>
              Invoice Details
            </p>
            <p className='flex flex-col sm:flex-row sm:items-center sm:gap-2'>
              <span className='text-xs text-grey-700'>Number:</span>
              <span className='truncate text-xs font-medium'>
                {invoiceDetails?.[0]?.number}
              </span>
            </p>
            <p className='flex flex-col sm:flex-row sm:items-center sm:gap-2'>
              <span className='text-xs text-grey-700'>Rate:</span>
              <span className='truncate text-xs font-medium'>
                {invoiceDetails?.[0]?.rate}
              </span>
            </p>
            <p className='flex flex-col sm:flex-row sm:items-center sm:gap-2'>
              <span className='text-xs text-grey-700'>Date:</span>
              <span className='truncate text-xs font-medium'>
                {invoiceDetails?.[0]?.date}
              </span>
            </p>
            {invoiceDetails?.[0]?.terms && (
              <p className='flex flex-col sm:flex-row sm:items-center sm:gap-2'>
                <span className='text-xs text-grey-700'>Terms:</span>
                <span className='truncate text-xs font-medium'>
                  {invoiceDetails[0].terms}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className='my-4 h-[1px] w-full bg-divider-primary' />

        <div className='mt-4 flex items-center justify-between'>
          <p className='text-sm font-medium text-foreground sm:text-lg'>
            Summary
          </p>
          <p className='text-xs text-grey-700 sm:text-sm'>{date}</p>
        </div>

        <div className='overflow-x-auto'>
          <table className='mt-3 w-full border-collapse'>
            <thead>
              <tr className='border-b text-left text-xs text-grey-700 sm:text-sm'>
                <th className='p-2 font-semibold'>Item</th>
                <th className='p-2 text-center font-semibold'>Quantity</th>
                <th className='p-2 text-right font-semibold'>Unit Price</th>
                <th className='p-2 text-right font-semibold'>Amount</th>
              </tr>
            </thead>
            <tbody>
              {invoiceItems?.map((item, index) => (
                <tr
                  key={index}
                  className='border-b text-xs text-grey-700 sm:text-sm'
                >
                  <td className='p-2'>{item.project}</td>
                  <td className='p-2 text-center'>{item.quantity}</td>
                  <td className='p-2 text-right'>
                    {currency} {item.unit_price.toLocaleString()}
                  </td>
                  <td className='p-2 text-right font-medium'>
                    {currency}{' '}
                    {(item.unit_price * item.quantity).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className='border-t-2 border-divider-primary'>
                <td colSpan={3} className='p-2 text-right font-semibold'>
                  Subtotal:
                </td>
                <td className='p-2 text-right font-semibold'>
                  {currency} {calculatedSubtotal.toLocaleString()}
                </td>
              </tr>
              <tr className='border-t'>
                <td colSpan={3} className='p-2 text-right text-lg font-bold'>
                  Total:
                </td>
                <td className='p-2 text-right text-lg font-bold'>
                  {currency} {(totalAmount || amount || 0).toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
};

export default InvoiceCard;
