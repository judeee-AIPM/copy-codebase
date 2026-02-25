import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import Link from 'next/link';

import PencilEditIcon from '@/assets/icons/dashboard/pencil-edit.svg';
import TrashBin from '@/assets/icons/dashboard/trash.svg';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Customer } from '@/features/customers/types';
import { TFunction } from '@/i18n/types';
import { cn } from '@/lib/utils';

import { EditCustomer } from '../edit-customer';
import { DeleteCustomerConfirmationModal } from '../modals/delete-customer';

export const CustomersTableColumnsDef = (
  i18n: TFunction<'customers.table'>
): ColumnDef<Customer>[] => [
  {
    accessorKey: 'name',
    header: i18n('columns.name'),
    cell: Name
  },
  {
    accessorKey: 'email',
    header: i18n('columns.email'),
    cell: ({ row }) => (
      <p className={cn('text-xs text-grey-700')}>{row.original.email}</p>
    )
  },
  {
    accessorKey: 'phoneNumber',
    header: i18n('columns.mobile'),
    cell: ({ row }) => (
      <p
        className={cn(
          'whitespace-nowrap text-xs',
          row.original.mobile_number ? 'text-grey-700' : 'text-[#ccc]'
        )}
      >
        {row.original.mobile_number ?? 'No mobile number'}
      </p>
    )
  },
  {
    accessorKey: 'createdAt',
    header: i18n('columns.created'),
    cell: ({ row }) => {
      return (
        <p className='whitespace-nowrap text-xs text-grey-700'>
          {format(row.original.created_at, 'MMM dd, HH:mm')}
        </p>
      );
    }
  },
  {
    accessorKey: 'actions',
    header: '',
    cell: ({ row }) => <ActionButton customer={row.original} t={i18n} />
  }
];

const Name = ({ row }) => {
  return (
    <Link href={`/customers/${row.original.id}`}>
      <div className='flex items-center gap-2 duration-500 hover:opacity-75'>
        <Avatar
          alt={row.original.name}
          src={''}
          className='h-8 w-8 border-none bg-brand-primary text-[10px] font-semibold text-white'
        />
        <p className='whitespace-nowrap text-sm font-medium text-grey-800'>
          {row.original.name}
        </p>
      </div>
    </Link>
  );
};

interface ActionProps {
  t: TFunction<'customers.table'>;
  customer: Customer;
}

const ActionButton = ({ customer, t }: ActionProps) => {
  return (
    <div className='flex items-center justify-end gap-1'>
      <EditCustomer
        customer={customer}
        trigger={
          <Button variant='ghost' title={t('action_btns.edit_customer')}>
            <PencilEditIcon />
          </Button>
        }
      />

      <DeleteCustomerConfirmationModal
        customerId={customer.id}
        trigger={
          <Button variant='ghost' title={t('action_btns.delete_customer')}>
            <TrashBin />
          </Button>
        }
      />
    </div>
  );
};
