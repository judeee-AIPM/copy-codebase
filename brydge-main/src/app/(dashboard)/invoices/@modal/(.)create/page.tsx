'use client';

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';

import { Modal } from '@/components/modal';
import { paths } from '@/config/paths';
import { CreateInvoice } from '@/features/invoices/components';

const InterceptedCreateInvoice = () => {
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
      <CreateInvoice onBack={() => setOpen(false)} />
    </Modal>
  );
};

export default InterceptedCreateInvoice;
