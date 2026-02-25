import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import { RequestResponse } from '@/features/dealroom/types';
import { TFunction } from '@/i18n/types';
import { shortenUUID } from '@/lib/utils';

import ActionCell from './action-cell';

export const RequestResponsesTableColumnsDef = (
  i18n: TFunction<'buy_dealroom.request_details.responses_table'>,
  requestId: string,
  onStatusUpdate?: () => void
): ColumnDef<RequestResponse>[] => [
  {
    accessorKey: 'seller_id',
    header: 'Seller ID',
    cell: ({ row }) => (
      <p className='text-grey-600'>{shortenUUID(row.original.seller_id)}</p>
    )
  },
  {
    accessorKey: 'seller_name',
    header: i18n('columns.seller_name'),
    cell: ({ row }) => (
      <p className='text-grey-600'>{row.original.seller_name}</p>
    )
  },
  {
    accessorKey: 'quoted_price',
    header: i18n('columns.quoted_price'),
    cell: ({ row }) => (
      <p className='font-medium text-grey-800'>{row.original.quoted_price}</p>
    )
  },
  {
    accessorKey: 'quantity',
    header: i18n('columns.quantity'),
    cell: ({ row }) => (
      <p className='text-grey-600'>
        {row.original.quantity} {row.original.measurement}
      </p>
    )
  },
  {
    accessorKey: 'delivery_date',
    header: i18n('columns.delivery_time'),
    cell: ({ row }) => {
      const date = row.original.delivery_date
        ? new Date(row.original.delivery_date)
        : null;
      return (
        <p className='whitespace-nowrap text-grey-600'>
          {date && !isNaN(date.getTime()) ? format(date, 'dd MMMM, yyyy') : '—'}
        </p>
      );
    }
  },
  {
    accessorKey: 'created_at',
    header: i18n('columns.quote_date'),
    cell: ({ row }) => (
      <p className='whitespace-nowrap text-grey-600'>
        {format(new Date(row.original.created_at), 'dd MMMM, yyyy')}
      </p>
    )
  },
  {
    accessorKey: 'action',
    header: i18n('columns.action.title'),
    cell: ({ row }) => (
      <ActionCell
        row={row}
        requestId={requestId}
        i18n={i18n}
        onStatusUpdate={onStatusUpdate}
      />
    )
  }
];
