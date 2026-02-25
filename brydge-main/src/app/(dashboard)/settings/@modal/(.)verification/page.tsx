'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

import { Modal } from '@/components/modal';
import { paths } from '@/config/paths';
import { BusinessVerification } from '@/features/settings/components';

const InterceptedBusinessVerification = () => {
  const [open, setOpen] = useState(true);
  const router = useRouter();

  const handleBack = () => {
    const referrer = document.referrer;
    const currentDomain = window.location.hostname;
    if (referrer && new URL(referrer).hostname === currentDomain) {
      router.back();
    } else {
      router.push(paths.dashboard.invoices.root());
    }
    setOpen(false);
  };

  return (
    <Modal
      open={open}
      modal
      // autoClose={false}
      className='p-0'
      hideTitle
      hideCloseButton
      fullScreen
      title='Create Invoice'
      toggleModal={handleBack}
    >
      <BusinessVerification onBack={() => setOpen(false)} />
    </Modal>
  );
};

export default InterceptedBusinessVerification;
