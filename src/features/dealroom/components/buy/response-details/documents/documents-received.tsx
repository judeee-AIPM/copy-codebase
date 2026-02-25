'use client';

import { useMemo } from 'react';

import { DataTable } from '@/components/data-table';
import { RfqDocumentType } from '@/features/dealroom/api/dealroom';
import { useTranslations } from '@/i18n';

import { DocumentsTableColumnsDef } from './columns';

type DocumentsReceivedTableProps = {
  documents: RfqDocumentType[];
  isLoading: boolean;
};

export const DocumentsReceivedTable = ({
  documents,
  isLoading
}: DocumentsReceivedTableProps) => {
  const t = useTranslations('buy_dealroom.response_details.documents.table');
  const columns = useMemo(() => DocumentsTableColumnsDef(t), [t]);

  return (
    <div>
      <div className='rounded-xl border border-[#F5F5F5] bg-white p-2 shadow-sm'>
        <DataTable
          hasError={false}
          isLoading={isLoading}
          data={documents}
          columns={columns}
        />
      </div>
    </div>
  );
};
