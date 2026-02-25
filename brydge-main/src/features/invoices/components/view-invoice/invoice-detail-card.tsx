import Link from 'next/link';

import LogoText from '@/assets/icons/logo-text-black-small.svg';
import DarkLogo from '@/assets/icons/logo-text-white.svg';

export interface InvoiceCardType {
  id?: string;
  name?: string;
  flag?: React.ReactNode;
  amount?: number;
  biller?: Array<{
    // address: string;
    name: string;
    email: string;
    phone: string;
  }>;
  billedTo?: Array<{
    // address: string;
    name: string;
    email: string;
    phone: string;
  }>;
  invoiceDetails?: Array<{
    number: string;
    rate: string;
    date: string;
    dueDate?: string;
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
  tax?: number;
  discount?: number;
  paymentInfo?: {
    accountNumber: string;
    bankName: string;
  };
  paymentMemo?: string;
  isPdf?: boolean;
}

const InvoiceCardDetail = ({
  id,
  // name,
  amount,
  // date,
  // flag,
  biller,
  billedTo,
  invoiceDetails,
  invoiceItems,
  currency,
  totalAmount,
  tax = 0,
  discount = 0,
  paymentInfo,
  paymentMemo,
  isPdf
}: InvoiceCardType) => {
  return (
    <div className='flex w-full flex-col gap-8 border border-divider-secondary bg-white'>
      <div className='px-4 pt-6 sm:px-8'>
        <span className='block dark:hidden'>
          <LogoText />
        </span>
        <span className='hidden dark:block'>
          <DarkLogo />
        </span>
      </div>
      <h1 className='text-md px-4 font-bold text-grey-800 sm:px-8'>
        Invoice <span className='text-gray-400'>#{id}</span>
      </h1>

      <div className='grid grid-cols-1 gap-8 p-4 sm:grid-cols-2 sm:p-8 lg:grid-cols-3'>
        <div className='min-w-0 break-words'>
          <p className='mb-3 text-sm font-bold text-grey-800'>Bill To</p>
          <p
            className={
              isPdf
                ? 'whitespace-normal break-all font-medium'
                : 'truncate font-medium'
            }
          >
            {billedTo?.[0]?.name}
          </p>

          <p
            className={
              isPdf
                ? 'whitespace-normal break-all text-xs text-grey-700'
                : 'truncate text-xs text-grey-700'
            }
          >
            {billedTo?.[0]?.email}
          </p>

          <p
            className={
              isPdf
                ? 'whitespace-normal break-all text-xs text-grey-700'
                : 'truncate text-xs text-grey-700'
            }
          >
            {billedTo?.[0]?.phone}
          </p>
        </div>

        <div className='min-w-0 break-words'>
          <p className='mb-3 text-sm font-bold text-grey-800'>Bill From</p>
          <p
            className={
              isPdf
                ? 'whitespace-normal break-all text-xs text-grey-700'
                : 'truncate text-xs text-grey-700'
            }
          >
            {biller?.[0]?.name}
          </p>
          {/* {biller?.[0]?.address && (
            <p className='break-words text-xs text-grey-700'>
              {biller[0].address}
            </p>
          )} */}
          <p
            className={
              isPdf
                ? 'whitespace-normal break-all text-xs text-grey-700'
                : 'truncate text-xs text-grey-700'
            }
          >
            {biller?.[0]?.email}
          </p>
          <p
            className={
              isPdf
                ? 'whitespace-normal break-all text-xs text-grey-700'
                : 'truncate text-xs text-grey-700'
            }
          >
            {biller?.[0]?.phone}
          </p>
        </div>

        <div className='min-w-0 break-words'>
          <div className='mb-4'>
            <p className='mb-1 text-sm font-bold text-grey-800'>Invoice date</p>
            <p className='text-sm text-grey-700'>
              {invoiceDetails?.[0]?.date || '----'}
            </p>
          </div>
          <div>
            <p className='mb-1 text-sm font-bold text-grey-800'>Due date</p>
            <p className='text-sm text-grey-700'>
              {invoiceDetails?.[0]?.dueDate || '----'}
            </p>
          </div>
        </div>
      </div>

      <div className='hidden overflow-x-auto rounded-lg border border-divider-secondary px-4 py-8 sm:px-8 md:block'>
        <table className='w-full border-collapse'>
          <thead>
            <tr className='border-b border-divider-secondary bg-divider-secondary'>
              <th className='p-4 text-left text-sm font-semibold text-grey-700'>
                S/N
              </th>
              <th className='p-4 text-left text-sm font-semibold text-grey-700'>
                Description
              </th>
              <th className='p-4 text-center text-sm font-semibold text-grey-700'>
                Quantity
              </th>
              <th className='p-4 text-right text-sm font-semibold text-grey-700'>
                Unit Price
              </th>
              <th className='p-4 text-right text-sm font-semibold text-grey-700'>
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {invoiceItems?.map((item, index) => (
              <tr key={index} className='border-b border-divider-secondary'>
                <td className='p-4 text-sm text-grey-700'>{index + 1}</td>
                <td className='p-4 text-sm text-grey-700'>{item.project}</td>
                <td className='p-4 text-center text-sm text-grey-700'>
                  {item.quantity}
                </td>
                <td className='p-4 text-right text-sm text-grey-700'>
                  {currency} {item.unit_price.toLocaleString()}
                </td>
                <td className='p-4 text-right text-sm text-grey-700'>
                  {currency}{' '}
                  {(item.unit_price * item.quantity).toLocaleString()}
                </td>
              </tr>
            ))}
            {tax > 0 && (
              <tr className='border-b border-divider-secondary'>
                <td
                  colSpan={4}
                  className='p-4 text-right text-sm font-medium text-grey-700'
                >
                  Tax
                </td>
                <td className='p-4 text-right text-sm text-grey-700'>
                  {currency} {tax.toLocaleString()}
                </td>
              </tr>
            )}
            {discount > 0 && (
              <tr className='border-b border-divider-secondary'>
                <td
                  colSpan={4}
                  className='p-4 text-right text-sm font-medium text-grey-700'
                >
                  Discount
                </td>
                <td className='p-4 text-right text-sm text-grey-700'>
                  {currency} {discount.toLocaleString()}
                </td>
              </tr>
            )}
            <tr className='bg-divider-secondary'>
              <td
                colSpan={4}
                className='p-4 text-right text-base font-bold text-grey-800'
              >
                Total
              </td>
              <td className='p-4 text-right text-base font-bold text-grey-800'>
                {currency} {(totalAmount || amount || 0).toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className='block rounded-lg px-4 py-4 md:hidden'>
        <table className='w-full'>
          <thead>
            <tr className='border-b border-divider-secondary'>
              <th className='pb-3 text-left text-sm font-medium text-grey-500'>
                Item
              </th>
              <th className='pb-3 text-center text-sm font-medium text-grey-500'>
                Quantity
              </th>
              <th className='pb-3 text-right text-sm font-medium text-grey-500'>
                Unit Price
              </th>
              <th className='pb-3 text-right text-sm font-medium text-grey-500'>
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {invoiceItems?.map((item, index) => (
              <tr
                key={index}
                className='border-b border-divider-secondary last:border-0'
              >
                <td className='py-3 text-sm text-grey-700'>{item.project}</td>
                <td className='py-3 text-center text-sm text-grey-700'>
                  {item.quantity}
                </td>
                <td className='py-3 text-right text-sm text-grey-700'>
                  {currency} {item.unit_price.toLocaleString()}
                </td>
                <td className='py-3 text-right text-sm text-grey-700'>
                  {currency}{' '}
                  {(item.unit_price * item.quantity).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className='border-t-2 border-divider-secondary'>
              <td
                colSpan={3}
                className='text-grey-900 pt-3 text-right text-lg font-semibold'
              >
                Total:
              </td>
              <td className='text-grey-900 pt-3 text-right text-lg font-bold'>
                {currency} {(totalAmount || amount || 0).toLocaleString()}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className='grid grid-cols-1 gap-8 px-4 py-0 sm:grid-cols-2 sm:px-8'>
        <div>
          <p className='mb-3 text-sm font-bold text-grey-800'>Payment info</p>
          <p className='text-sm text-grey-700'>
            Account number:{' '}
            <span className='font-medium'>
              {paymentInfo?.accountNumber || '1234567890'}
            </span>
          </p>
          <p className='text-sm text-grey-700'>
            Bank name:{' '}
            <span className='font-medium'>
              {paymentInfo?.bankName || 'Globus bank'}
            </span>
          </p>
        </div>

        {paymentMemo && (
          <div>
            <p className='mb-3 text-sm font-bold text-grey-800'>Payment memo</p>
            <p className='text-sm text-grey-700'>{paymentMemo}</p>
          </div>
        )}
      </div>

      <div className='mt-8 border-t border-divider-primary bg-divider-primary px-4 py-8 sm:px-8'>
        <div className='mb-4 flex items-center justify-between'>
          <div>
            <p className='text-sm font-bold text-grey-800'>
              Powered by Brydgehq
            </p>
            <Link href='https://brydgehq.co' className='text-sm text-grey-700'>
              www.brydgehq.co
            </Link>
          </div>
          <span className='block dark:hidden'>
            <LogoText />
          </span>
          <span className='hidden dark:block'>
            <DarkLogo />
          </span>
        </div>

        <p className='mb-2 text-xs text-grey-700'>
          Banking services are provided by Wema Bank. Brydge Technologies is not
          a bank and does not directly offer banking services. All banking
          operations and financial transactions are facilitated by Wema Bank in
          accordance with applicable regulations.
        </p>

        <p
          className={
            isPdf
              ? 'whitespace-normal break-all text-xs text-grey-700'
              : 'truncate text-xs text-grey-700'
          }
        >
          Better Brydge technologies
        </p>
        <p
          className={
            isPdf
              ? 'whitespace-normal break-all text-xs text-grey-700'
              : 'truncate text-xs text-grey-700'
          }
        >
          447 Broadway, 2nd floor, 1319New York, NY 10001, EIN ••5974
        </p>
      </div>
    </div>
  );
};

export default InvoiceCardDetail;
