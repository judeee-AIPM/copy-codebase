'use client';
import { Plus } from 'lucide-react';
import React from 'react';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { NewWalletForm } from '@/features/wallets/components/new-wallet';
import { useTranslations } from '@/i18n';
import { StatusProps } from '@/types';

type Props = {
  label: string;
};

export const ExportTransactionModal = ({ label }: Props) => {
  const [show, setShow] = React.useState(false);
  const [status, setStatus] = React.useState<StatusProps>('idle');
  const t = useTranslations('wallets.new_wallet');

  function handleCancel(v: boolean) {
    setShow(v);
    setStatus('idle');
  }

  return (
    <Modal
      open={show}
      autoClose={false}
      toggleModal={handleCancel}
      hideTitle={status !== 'idle'}
      containerClassName={status !== 'idle' ? 'max-w-lg' : ''}
      trigger={
        <Button onClick={() => setShow(true)}>
          <Plus />
          <p>{label}</p>
        </Button>
      }
      title={t('title')}
    >
      <NewWalletForm
        status={status}
        setStatus={setStatus}
        onCancel={() => handleCancel(false)}
      />
    </Modal>
  );
};
