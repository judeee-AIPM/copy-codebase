'use client';

import React from 'react';

// import { useFormatter } from '@/i18n';
// import { formatISODate } from '@/lib/utils';
// import { Currencies } from '@/types/currency';

type PaymentLike = {
  id?: string;
  description?: string;
  unit_price?: number;
  created_at?: string;
};

export const PaymentDetailsTable = (
  {
    // items,
    // invoiceCreatedAt
  }: {
    items: PaymentLike[];
    invoiceCreatedAt?: string;
  }
) => {
  // const format = useFormatter();

  // const renderAmount = (kobo?: number) =>
  //   format.number(kobo || 0, {
  //     currency: Currencies.NGN,
  //     currencyDisplay: 'narrowSymbol',
  //     style: 'currency'
  //   });

  return (
    <div className='flex flex-col gap-2'>
      <h4 className='text-base font-semibold text-grey-800'>Payments</h4>

      <div className='overflow-x-auto'>
        <table className='w-full border-collapse'>
          <thead>
            <tr>
              <th className='border border-divider-primary bg-white p-3 text-left text-xs font-medium text-grey-600'>
                Amount
              </th>
              <th className='border border-divider-primary bg-white p-3 text-left text-xs font-medium text-grey-600'>
                Description
              </th>
              <th className='border border-divider-primary bg-white p-3 text-left text-xs font-medium text-grey-600'>
                Date
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td
                className='border border-divider-primary p-3 text-center text-sm text-grey-600'
                colSpan={3}
              >
                No payments made yet
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
