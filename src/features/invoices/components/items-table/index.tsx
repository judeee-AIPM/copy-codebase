'use client';

import React from 'react';

import { useFormatter } from '@/i18n';
import { koboToNaira } from '@/lib/utils';
import { Currencies } from '@/types/currency';

type ItemRow = {
  id?: string;
  item: string;
  quantity: number;
  unit_price: number; // in kobo
};

export const ItemsTable = ({
  items,
  // currencySymbol = '₦',
  taxAmount = 0, // in naira
  discountAmount = 0, // in naira
  totalAmount = 0 // in naira
}: {
  items: ItemRow[];
  currencySymbol?: string;
  taxAmount?: number;
  discountAmount?: number;
  totalAmount?: number;
}) => {
  const format = useFormatter();

  const formatMoney = (naira: number) =>
    format.number(naira, {
      currency: Currencies.NGN,
      currencyDisplay: 'narrowSymbol',
      style: 'currency'
    });

  return (
    <div className='flex flex-col gap-2'>
      <h4 className='text-base font-semibold text-grey-800'>Item details</h4>

      <div className='overflow-x-auto'>
        <table className='w-full border-collapse'>
          <thead>
            <tr>
              <th className='border border-divider-primary p-3 text-left text-xs font-medium text-grey-600'>
                S/N
              </th>
              <th className='border border-divider-primary p-3 text-left text-xs font-medium text-grey-600'>
                Description
              </th>
              <th className='border border-divider-primary p-3 text-center text-xs font-medium text-grey-600'>
                Quantity
              </th>
              <th className='border border-divider-primary p-3 text-right text-xs font-medium text-grey-600'>
                Unit Price
              </th>
              <th className='border border-divider-primary p-3 text-right text-xs font-medium text-grey-600'>
                Amount
              </th>
            </tr>
          </thead>
          <tbody>
            {items?.map((row, idx) => {
              const unitNaira = koboToNaira(row.unit_price);
              const amountNaira = koboToNaira(row.unit_price * row.quantity);
              return (
                <tr key={row.id || idx}>
                  <td className='border border-divider-primary p-3 text-sm text-grey-700'>
                    {String(idx + 1).padStart(2, '0')}
                  </td>
                  <td className='border border-divider-primary p-3 text-sm text-grey-800'>
                    {row.item}
                  </td>
                  <td className='border border-divider-primary p-3 text-center text-sm text-grey-700'>
                    {row.quantity}
                  </td>
                  <td className='border border-divider-primary p-3 text-right text-sm text-grey-800'>
                    {formatMoney(unitNaira)}
                  </td>
                  <td className='border border-divider-primary p-3 text-right text-sm text-grey-800'>
                    {formatMoney(amountNaira)}
                  </td>
                </tr>
              );
            })}

            {taxAmount > 0 && (
              <tr>
                <td
                  className='border border-divider-primary p-3 text-right text-sm text-grey-700'
                  colSpan={4}
                >
                  Tax
                </td>
                <td className='border border-divider-primary p-3 text-right text-sm text-grey-800'>
                  {formatMoney(taxAmount)}
                </td>
              </tr>
            )}

            {discountAmount > 0 && (
              <tr>
                <td
                  className='border border-divider-primary p-3 text-right text-sm text-grey-700'
                  colSpan={4}
                >
                  Discount
                </td>
                <td className='border border-divider-primary p-3 text-right text-sm text-grey-800'>
                  {formatMoney(discountAmount)}
                </td>
              </tr>
            )}

            <tr>
              <td
                className='border border-divider-primary p-3 text-right text-base font-bold text-grey-800'
                colSpan={4}
              >
                Total
              </td>
              <td className='border border-divider-primary p-3 text-right text-base font-bold text-grey-800'>
                {formatMoney(totalAmount)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
