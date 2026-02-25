import { ColumnDef } from '@tanstack/react-table';
import { format } from 'date-fns';

import { MediaViewer } from '@/components/media-viewer';
import { RfqDocumentType } from '@/features/dealroom/api/dealroom';
import { TFunction } from '@/i18n/types';

export const DocumentsTableColumnsDef = (
  i18n: TFunction<'buy_dealroom.response_details.documents.table'>
): ColumnDef<RfqDocumentType>[] => [
  {
    accessorKey: 'document_name',
    header: i18n('columns.document_name'),
    cell: ({ row }) => <p>{row.original.document_name}</p>
  },
  {
    accessorKey: 'created_at',
    header: i18n('columns.date_sent'),
    cell: ({ row }) => (
      <p className='whitespace-nowrap'>
        {format(new Date(row.original.created_at), 'dd MMMM, yyyy')}
      </p>
    )
  },
  {
    accessorKey: 'action',
    header: i18n('columns.action.title'),
    cell: ({ row }) => <MediaViewer fileUrl={row.original.document_url} />
  }
];
