import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import { Avatar } from '@/components/ui/avatar';
import { TFunction } from '@/i18n/types';
import { cn } from '@/lib/utils';

import { Vendor } from '../../types';

export const VendorsTableColumnsDef = (
  i18n: TFunction<'vendors.table'>
): ColumnDef<Vendor>[] => [
  {
    accessorKey: 'name',
    header: i18n('columns.name'),
    cell: Name
  },
  // {
  //   accessorKey: 'typ',
  //   header: i18n('columns.currency'),
  //   cell: ({ row }) => (
  //     <p className={cn('text-xs uppercase text-grey-700')}>
  //       {row.original.currency}
  //     </p>
  //   )
  // },
  {
    accessorKey: 'email',
    header: i18n('columns.email'),
    cell: ({ row }) => (
      <p className={cn('text-xs text-grey-700')}>
        {row.original.email || 'No email provided'}
      </p>
    )
  },
  {
    accessorKey: 'created_at',
    header: i18n('columns.created'),
    cell: ({ row }) => {
      return (
        <p className='whitespace-nowrap text-xs text-grey-700'>
          {format(row.original.created_at, 'MMM dd, HH:mm')}
        </p>
      );
    }
  }
];

const Name = ({ row }) => {
  const name =
    row.original.business_name ??
    row.original.first_name + ' ' + row.original.last_name;
  return (
    <div className='flex items-center gap-2'>
      <Avatar
        alt={name}
        src={''}
        className='h-8 w-8 border-none bg-brand-primary text-[10px] font-semibold text-white max-sm:hidden'
      />
      <p className='whitespace-nowrap text-sm font-medium text-grey-800'>
        {name}
      </p>
      {row.original.vendor_type ? (
        <div className='bg-grey-400/5 rounded border-[0.5px] border-divider-secondary px-1 py-0.5 text-grey-600'>
          <p className='text-xs font-medium capitalize'>
            {row.original.vendor_type}
          </p>
        </div>
      ) : null}
    </div>
  );
};
