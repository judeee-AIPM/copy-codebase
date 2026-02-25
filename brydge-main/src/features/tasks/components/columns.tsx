import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';
import { ChevronRight, Upload } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { TasksTableType } from '@/features/dealroom/types';
import { TFunction } from '@/i18n/types';

export const TasksTableColumnsDef = (
  i18n: TFunction<'buy_dealroom.requests_table'>,
  handleView: (task: TasksTableType) => void
): ColumnDef<TasksTableType>[] => [
  {
    accessorKey: 'title',
    header: i18n('columns.description'),
    cell: ({ row }) => (
      <div className='flex items-center gap-2 text-sm'>
        <Upload size={14} className='shrink-0 text-grey-700' />
        <p className='text-grey-700'>{row.original.title}</p>
      </div>
    )
  },
  {
    accessorKey: 'created_at',
    header: 'Date',
    cell: ({ row }) => (
      <p className='font-medium text-grey-700'>
        {format(new Date(row.original.created_at), 'dd MMMM, yyyy')}
      </p>
    )
  },
  {
    accessorKey: 'action',
    header: () => <div className='text-right'>{i18n('columns.action')}</div>,
    cell: ({ row }) => (
      <div className='flex justify-end'>
        <Button
          variant='outline'
          size='sm'
          className='text-brand-primary'
          onClick={() => handleView(row.original)}
        >
          <p className='text-sm font-medium'>{i18n('action.view')}</p>
          <ChevronRight />
        </Button>
      </div>
    )
  }
];
