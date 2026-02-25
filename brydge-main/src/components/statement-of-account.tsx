import React from 'react';

import Logo from '@/assets/icons/logo-text-black-small.svg';
import { formatCurrencyWithSymbol } from '@/lib/currency';
import { formatISODate, koboToNaira } from '@/lib/utils';

export default function StatementOfAccount({ transaction, date, account }) {
  const sum = (type: string) => {
    return transaction
      .filter((t) => t.transaction_type === type)
      .reduce((acc, t) => acc + t.destination_amount, 0);
  };

  return (
    <div className='bg-white p-8' style={{ width: '794px' }}>
      {' '}
      {/* A4 width in pixels */}
      <div className='rounded-lg bg-[#FAFAFA] p-8 shadow-sm'>
        <div className='mb-5'>
          <Logo />
        </div>

        <h1 className='mb-6 text-2xl font-bold'>Account statement</h1>

        <div className='mb-2 text-sm text-gray-600'>
          <span className='font-medium text-black'>Download date:</span>{' '}
          {formatISODate(new Date().toISOString())}
        </div>
        <div className='mb-8 text-sm text-gray-600'>
          <span className='font-medium text-black'>From:</span>{' '}
          {formatISODate(date.from)}{' '}
          <span className='ml-4 font-medium text-black'>To:</span>{' '}
          {formatISODate(date.to)}
        </div>

        <div className='mb-12 grid grid-cols-2 gap-4'>
          <div className='rounded-lg bg-white px-5 py-8'>
            <h2 className='mb-4 text-lg font-semibold'>Account details</h2>
            <div className='space-y-3'>
              <div className='flex justify-between'>
                <span className='text-sm text-gray-500'>Account type</span>
                <span className='text-sm font-medium'>Savings account</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-sm text-gray-500'>Account number</span>
                <span className='text-sm font-medium'>{account}</span>
              </div>
              <div className='flex justify-between'>
                <span className='text-sm text-gray-500'>Reference number</span>
                <span className='text-sm font-medium'>12BR0059695049</span>
              </div>
            </div>
          </div>

          <div className='rounded-lg bg-white px-5 py-8'>
            <h2 className='mb-4 text-lg font-semibold'>Summary</h2>
            <div className='space-y-3'>
              <div className='flex justify-between'>
                <span className='text-sm text-gray-500'>Beginning Balance</span>
                <span className='text-sm font-medium'>
                  {formatCurrencyWithSymbol(
                    koboToNaira(transaction?.at(-1)?.balance_after),
                    transaction?.at(-1)?.destination_currency || 'NGN'
                  )}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-sm text-gray-500'>Total Withdrawals</span>
                <span className='text-sm font-medium'>
                  {formatCurrencyWithSymbol(
                    koboToNaira(sum('debit')),
                    transaction[0]?.destination_currency || 'NGN'
                  )}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-sm text-gray-500'>Total Deposits</span>
                <span className='text-sm font-medium'>
                  {formatCurrencyWithSymbol(
                    koboToNaira(sum('credit')),
                    transaction[0]?.destination_currency || 'NGN'
                  )}
                </span>
              </div>
              <div className='flex justify-between'>
                <span className='text-sm text-gray-500'>Statement Balance</span>
                <span className='text-sm font-medium'>
                  {formatCurrencyWithSymbol(
                    koboToNaira(transaction[0]?.balance_after),
                    transaction[0]?.destination_currency || 'NGN'
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className='rounded-lg bg-white pt-4'>
          <h2 className='mb-4 ml-4 text-lg font-semibold'>All transactions</h2>
          <div>
            <table className='w-full'>
              <thead>
                <tr className='bg-[#FAFAFA]'>
                  <th className='border px-4 py-3 text-left text-sm font-medium text-gray-600'>
                    Date
                  </th>
                  <th className='border px-4 py-3 text-left text-sm font-medium text-gray-600'>
                    Description
                  </th>
                  <th className='border px-4 py-3 text-left text-sm font-medium text-gray-600'>
                    Type
                  </th>
                  <th className='border px-4 py-3 text-left text-sm font-medium text-gray-600'>
                    Amount
                  </th>
                  <th className='border px-4 py-3 text-left text-sm font-medium text-gray-600'>
                    Closing Balance
                  </th>
                </tr>
              </thead>
              <tbody>
                {transaction.map((tx, i) => (
                  <tr key={i}>
                    <td className='border px-4 py-3 text-sm'>
                      {formatISODate(tx.created_at)}
                    </td>
                    <td className='border px-4 py-3 text-sm'>
                      {tx.description}
                    </td>
                    <td className='border px-4 py-3 text-sm'>
                      {tx.transaction_type}
                    </td>
                    <td className='border px-4 py-3 text-sm'>
                      {formatCurrencyWithSymbol(
                        koboToNaira(tx?.destination_amount),
                        tx?.destination_currency || 'NGN'
                      )}
                    </td>
                    <td className='border px-4 py-3 text-sm'>
                      {formatCurrencyWithSymbol(
                        koboToNaira(tx?.balance_after),
                        tx?.destination_currency || 'NGN'
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className='mt-12 border-t border-gray-200 pt-8'>
          <div className='flex items-start justify-between'>
            <div>
              <h3 className='mb-1 font-semibold'>Powered by Brydgehq</h3>
              <p className='mb-4 text-sm text-gray-500'>www.brydgehq.co</p>
              <p className='mb-4 max-w-xl text-xs text-gray-500'>
                Banking services are provided by our banking partners. Brydge
                Technologies is not a bank and does not directly offer banking
                services.
              </p>
              <p className='text-xs text-gray-400'>
                Better Brydge technologies
              </p>
              <p className='text-xs text-gray-400'>
                447 Broadway, 2nd floor, 1319New York, NY 10001, EIN ••5974
              </p>
            </div>
            <div className='flex items-center gap-2'>
              <Logo />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
