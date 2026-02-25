'use client';
import { useState } from 'react';

import FullscreenModalHeader from '@/components/fullscreen-modal-header';
import { Modal } from '@/components/modal';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';

import { AddCustomerForm } from './form';

export const AddCustomer = () => {
  const [open, setOpen] = useState(true);

  const t = useTranslations('customers.add_customer');

  return (
    <Modal
      open={open}
      modal
      className='bg-surface-primary p-0'
      hideTitle
      hideCloseButton
      fullScreen
      title={t('title')}
    >
      <div className='h-full'>
        <FullscreenModalHeader
          backUrl={paths.dashboard.customers.root()}
          title={t('title')}
          onClose={() => setOpen(false)}
        />
        <div>
          <AddCustomerForm />
        </div>
      </div>
    </Modal>
  );
};
