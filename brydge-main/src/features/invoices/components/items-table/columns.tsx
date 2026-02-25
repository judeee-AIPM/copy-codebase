import { ColumnDef } from '@tanstack/react-table';

import { useFormatter } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { koboToNaira } from '@/lib/utils';
import { Currencies } from '@/types/currency';

export type ItemDataType = {
  id?: string;
  item: string;
  quantity: number;
  unit_price: number;
  total: number;
};

export const ItemsColumnsDef = (
  i18n: TFunction<'invoices.invoice_detail.items_table'>
): ColumnDef<ItemDataType>[] => [
  {
    accessorKey: 'products',
    header: i18n('table_column.products'),
    cell: ({ row }) => {
      return <p className=''>{row.original.item}</p>;
    }
  },
  {
    accessorKey: 'qty',
    header: i18n('table_column.qty'),
    cell: ({ row }) => {
      return <p className=''>{row.original.quantity}</p>;
    }
  },
  {
    accessorKey: 'price',
    header: i18n('table_column.price'),
    cell: ({ row }) => <Amount amount={koboToNaira(row.original.unit_price)} />
  },
  {
    accessorKey: 'total',
    header: i18n('table_column.total'),
    cell: ({ row }) => (
      <Amount
        amount={koboToNaira(row.original.unit_price * row.original.quantity)}
      />
    )
  }
];

const Amount = ({ amount }) => {
  const format = useFormatter();
  return (
    <p className='py-1 font-medium'>
      {format.number(amount, {
        currency: Currencies.NGN,
        currencyDisplay: 'narrowSymbol',
        style: 'currency'
      })}
    </p>
  );
};
