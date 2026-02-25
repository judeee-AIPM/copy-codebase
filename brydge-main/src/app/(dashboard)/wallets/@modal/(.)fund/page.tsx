'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Modal } from '@/components/modal';
import { paths } from '@/config/paths';
import { FundWallet } from '@/features/wallets/components';

const InterceptedFundWallet = () => {
  const [open, setOpen] = useState(true);
  const router = useRouter();

  const handleBack = () => {
    const referrer = document.referrer;
    const currentDomain = window.location.hostname;
    if (referrer && new URL(referrer).hostname === currentDomain) {
      router.back();
    } else {
      router.push(paths.dashboard.wallets.root());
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
      <FundWallet onBack={() => setOpen(false)} />
    </Modal>
  );
};

export default InterceptedFundWallet;
