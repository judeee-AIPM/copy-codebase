'use client';
import { ReactNode, useState } from 'react';

import FullscreenModalHeader from '@/components/fullscreen-modal-header';
import { Modal } from '@/components/modal';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';

import { Vendor } from '../../types';

import { EditVendorForm } from './form';

export const EditVendor = ({
  vendor,
  trigger
}: {
  vendor: Vendor;
  trigger: ReactNode;
}) => {
  const [open, setOpen] = useState(false);

  const t = useTranslations('vendors.edit_vendor');

  return (
    <Modal
      open={open}
      trigger={trigger}
      modal
      className='bg-surface-primary p-0'
      hideTitle
      hideCloseButton
      fullScreen
      title={t('title')}
      toggleModal={setOpen}
    >
      <div className='h-full'>
        <FullscreenModalHeader
          navigate={false}
          backUrl={paths.dashboard.vendors.details(vendor.id)}
          title={t('title')}
          onClose={() => setOpen(false)}
        />
        <div className='max-md:p-6 max-sm:p-4'>
          <EditVendorForm vendor={vendor} onClose={() => setOpen(false)} />
        </div>
      </div>
    </Modal>
  );
};
