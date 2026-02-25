import React from 'react';
import useSWR from 'swr';

import Logo from '@/assets/icons/logo-text-black-small.svg';
import ReceiptIcon from '@/assets/icons/receipt.svg';
import { getVendor } from '@/features/payments/api';
import { getTransaction } from '@/features/payments/api/payments';
import { formatCurrencyWithSymbol } from '@/lib/currency';
import { formatISODate, koboToNaira } from '@/lib/utils';
import { useBusiness } from '@/store';

const Receipt = ({ transaction }) => {
  const business = useBusiness((state) => state.business);
  const { data: vendor } = useSWR(
    transaction?.vendor_id ? `/vendors/${transaction?.vendor_id}` : null,
    () => getVendor(transaction?.vendor_id)
  );
  const { data: transactionData, error: transactionError } = useSWR(
    transaction?.id ? `/transactions/${transaction?.id}` : null,
    () => getTransaction(transaction?.id),
    {
      shouldRetryOnError: true,
      errorRetryCount: 10,
      errorRetryInterval: 3000,
      revalidateOnMount: true
    }
  );

  if (transactionError && !transactionData) {
    throw new Error('Unable to load transaction. Please try again later.');
  }

  return (
    <div className='relative mx-auto max-w-2xl overflow-hidden bg-white'>
      <div className='flex items-center justify-between px-10 py-8'>
        <h1 className='text-3xl font-semibold text-gray-900'>
          Transaction Receipt
        </h1>
        <div className='flex h-10 w-10 items-center justify-center'>
          <ReceiptIcon />
        </div>
      </div>

      <div className='px-10 pb-8'>
        <div className='mb-8 text-5xl font-semibold text-gray-900'>
          {transactionData?.data?.transaction_type === 'debit' ? '-' : '+'}{' '}
          {formatCurrencyWithSymbol(
            koboToNaira(transactionData?.data?.destination_amount),
            transactionData?.data?.destination_currency || 'NGN'
          )}
        </div>
      </div>

      <div className='px-10'>
        <h2 className='mb-5 text-base font-semibold text-gray-900'>
          Transaction details:
        </h2>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>Transaction Amount</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {transactionData?.data?.destination_currency +
              ' ' +
              koboToNaira(transactionData?.data?.destination_amount)}
          </span>
        </div>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>Total Deduction</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {transactionData?.data?.source_currency +
              ' ' +
              koboToNaira(
                transactionData?.data?.source_amount +
                  transactionData?.data?.app_charges
              )}
          </span>
        </div>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>
            Indicative Rate* (Final settlement might differ)
          </span>
          <span className='text-right text-sm font-medium text-gray-900'>
            1 {transactionData?.data?.destination_currency} ={' '}
            {transactionData?.data?.destination_amount /
              transactionData?.data?.source_amount}{' '}
            {transactionData?.data?.source_currency}
          </span>
        </div>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>Recipient Details</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {/* {transactionData?.data?.sender_account_name === ''
              ? business?.name
              : transactionData?.data?.sender_account_name} */}
            {/* {vendor?.data.first_name + ' ' + vendor?.data.last_name} */}
            {vendor?.data?.bank_details?.account_name}
          </span>
        </div>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>Receiving Institution</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {transactionData?.data?.transaction_type === 'credit'
              ? 'Brydge Wallet'
              : vendor?.data?.bank_details?.bank_name ||
                vendor?.data?.mobile_money_details?.network}
          </span>
        </div>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>Sender Details</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {transactionData?.data?.sender_account_name === ''
              ? business?.name
              : transactionData?.data?.sender_account_name}
          </span>
        </div>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>Transaction Date</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {formatISODate(transactionData?.data?.created_at)}
          </span>
        </div>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>Description</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {transactionData?.data?.description}
          </span>
        </div>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>Status</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {transactionData?.data?.transaction_status}
          </span>
        </div>

        <div className='flex items-center justify-between border-b border-gray-100 py-2'>
          <span className='text-sm text-gray-500'>Payment Type</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {transactionData?.data?.purpose}
          </span>
        </div>

        <div className='flex items-center justify-between py-2'>
          <span className='text-sm text-gray-500'>Transaction ID</span>
          <span className='text-right text-sm font-medium text-gray-900'>
            {transactionData?.data?.id}
          </span>
        </div>
      </div>

      <div className='bg-gray-50 px-10 py-8'>
        <h3 className='mb-2 text-sm font-semibold text-gray-900'>
          Disclaimer:
        </h3>
        <p className='text-xs leading-relaxed text-gray-500'>
          This receipt is generated for record-keeping purposes only and does
          not confirm settlement. All transactions are subject to our terms and
          conditions. Brydge is not liable for delays, errors, or losses caused
          by third parties. If you experience any discrepancies or unauthorized
          transactions, please contact our customer support immediately.
        </p>
      </div>

      <div className='px-10 py-5'>
        <h3 className='mb-2 text-sm font-semibold text-gray-900'>
          Contact us:
        </h3>
        <div className='mb-1 text-xs text-gray-500'>support@brydgehq.co</div>
        <div className='text-xs text-gray-500'>+2347049594495</div>
      </div>

      <div className='border-t border-gray-200 bg-gray-50 px-10 py-5'>
        <div className='mb-4 flex items-center justify-between'>
          <div>
            <div className='text-xs text-gray-500'>Powered by Brydgehq</div>
            <div className='text-xs text-gray-500'>www.brydgehq.co</div>
          </div>
          <Logo />
        </div>
        <p className='text-xs leading-relaxed text-gray-400'>
          Banking services are provided by Wema Bank. Brydge Technologies is not
          a bank and does not directly offer banking services. All banking
          operations and financial transactions are facilitated by Wema Bank in
          accordance with applicable regulations.
        </p>
      </div>
    </div>
  );
};

export default Receipt;
