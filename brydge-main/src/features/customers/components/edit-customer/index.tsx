'use client';
import { ReactNode, useState } from 'react';

import FullscreenModalHeader from '@/components/fullscreen-modal-header';
import { Modal } from '@/components/modal';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';

import { Customer } from '../../types';

import { EditCustomerForm } from './form';

export const EditCustomer = ({
  customer,
  trigger
}: {
  customer: Customer;
  trigger: ReactNode;
}) => {
  const [open, setOpen] = useState(false);

  const t = useTranslations('customers.edit_customer');

  return (
    <Modal
      open={open}
      toggleModal={setOpen}
      trigger={trigger}
      modal
      className='bg-surface-primary p-0'
      hideTitle
      hideCloseButton
      fullScreen
      title={t('title')}
    >
      <div className='h-full'>
        <FullscreenModalHeader
          navigate={false}
          backUrl={paths.dashboard.customers.root()}
          title={t('title')}
          onClose={() => setOpen(false)}
        />
        <div>
          <EditCustomerForm
            customer={customer}
            onClose={() => setOpen(false)}
          />
        </div>
      </div>
    </Modal>
  );
};
