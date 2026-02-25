import { ColumnDef } from '@tanstack/react-table';
import { format, isValid } from 'date-fns';
import {
  BadgeCheckIcon,
  CircleXIcon,
  EyeIcon,
  FolderOpenIcon,
  LoaderIcon
} from 'lucide-react';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { RequestsTableType } from '@/features/dealroom/types';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { cn } from '@/lib/utils';

export const DealroomRequestsTableColumnsDef = (
  i18n: TFunction<'buy_dealroom.requests_table'>
): ColumnDef<RequestsTableType>[] => [
  {
    accessorKey: 'description',
    header: i18n('columns.description'),
    cell: ({ row }) => <p>{row?.original?.description}</p>
  },
  {
    accessorKey: 'quantity',
    header: i18n('columns.quantity'),
    cell: ({ row }) => (
      <p className='font-medium'>
        {row?.original?.quantity} {row?.original?.measurement}
      </p>
    )
  },
  {
    accessorKey: 'keywords',
    header: i18n('columns.category'),
    cell: ({ row }) => (
      <div className='flex flex-wrap items-center gap-1'>
        {row?.original?.keywords?.map((keyword, index) => (
          <p
            key={index}
            className='w-fit whitespace-nowrap rounded-md bg-surface-primary px-1 py-0.5 text-xs capitalize text-grey-800'
          >
            {keyword}
          </p>
        ))}
      </div>
    )
  },
  {
    accessorKey: 'created_at',
    header: i18n('columns.date_sent'),
    cell: ({ row }) => (
      <p className='whitespace-nowrap'>
        {format(new Date(row?.original?.created_at), 'dd MMMM, yyyy')}
      </p>
    )
  },
  {
    accessorKey: 'due_date',
    header: i18n('columns.expiry_date'),
    cell: ({ row }) => {
      const parsed = new Date(row?.original?.expiry_date);

      return (
        <p className='whitespace-nowrap'>
          {isValid(parsed) ? format(parsed, 'dd MMMM, yyyy') : '—'}
        </p>
      );
    }
  },
  {
    accessorKey: 'responses',
    header: i18n('columns.responses'),
    cell: ({ row }) => <p>{row?.original?.responses || 0}</p>
  },
  {
    accessorKey: 'status',
    header: i18n('columns.status'),
    cell: ({ row }) => <StatusBadge status={row?.original?.status} />
  },
  {
    accessorKey: 'action',
    header: i18n('columns.action'),
    cell: ({ row }) => (
      <Link href={`/buy/${row.original.id}`}>
        <Button variant='outline' size='sm'>
          <p className='text-sm font-medium'>{i18n('action.view')}</p>
          <EyeIcon />
        </Button>
      </Link>
    )
  }
];

export const StatusBadge = ({ status }: { status: string }) => {
  const t = useTranslations('buy_dealroom.requests_table.status');

  const normalizedStatus = status?.toLowerCase?.().trim();
  type UIStatus = 'negotiating' | 'open' | 'closed' | 'expired';

  const statusAliasMap: Record<string, UIStatus> = {
    accepted: 'negotiating',
    processing: 'closed'
  };
  const uiStatus: UIStatus =
    statusAliasMap[normalizedStatus] ?? (normalizedStatus as UIStatus);

  const textStyles: Record<UIStatus, string> = {
    negotiating: 'text-[#B400E6] bg-[#FAEBFE]',
    open: 'text-grey-400 bg-surface-primary',
    closed: 'text-[#287E39] bg-[#F2FFF8]',
    expired: 'text-[#F44100] bg-[#FFF2ED]'
  };

  const statusIcons: Record<UIStatus, React.ElementType> = {
    negotiating: LoaderIcon,
    open: FolderOpenIcon,
    closed: BadgeCheckIcon,
    expired: CircleXIcon
  };

  const Icon = statusIcons[uiStatus];

  return (
    <div
      className={cn(
        'flex w-fit items-center gap-1 rounded-md px-1 py-0.5',
        textStyles[uiStatus]
      )}
    >
      <Icon className='size-3.5' />
      <p className='text-xs font-medium capitalize'>{t(uiStatus as any)}</p>
    </div>
  );
};
