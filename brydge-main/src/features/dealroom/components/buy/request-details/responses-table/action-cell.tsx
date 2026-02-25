import Link from 'next/link';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { RequestResponse } from '@/features/dealroom/types';
import { TFunction } from '@/i18n/types';

import { DocumentModal } from './document-modal';

const ActionCell = ({
  row,
  requestId,
  i18n,
  onStatusUpdate
}: {
  row: { original: RequestResponse };
  requestId: string;
  i18n: TFunction<'buy_dealroom.request_details.responses_table'>;
  onStatusUpdate?: () => void;
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const isPending = row.original.status === 'pending';

  if (isPending) {
    return (
      <>
        <Button variant='outline' size='sm' onClick={() => setModalOpen(true)}>
          <p className='text-sm font-medium'>
            {i18n('columns.action.view_btn')}
          </p>
        </Button>
        <DocumentModal
          responseId={row.original.id}
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          onStatusUpdate={onStatusUpdate}
        />
      </>
    );
  }

  return (
    <Link href={`/buy/${requestId}/details/${row.original.id}`}>
      <Button variant='outline' size='sm'>
        <p className='text-sm font-medium'>{i18n('columns.action.view_btn')}</p>
      </Button>
    </Link>
  );
};
export default ActionCell;
