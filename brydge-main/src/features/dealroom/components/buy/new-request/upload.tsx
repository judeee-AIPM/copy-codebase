'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import FullscreenModalHeader from '@/components/fullscreen-modal-header';
import { Modal } from '@/components/modal';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';

import { RequestQuoteUploadForm } from './uploadform';

export const RequestQuoteUpload = () => {
  const [open, setOpen] = useState(true);
  const router = useRouter();

  const t = useTranslations('buy_dealroom.new_request');

  const handleBack = () => {
    const referrer = window.parent.location.href;
    const currentDomain = window.location.hostname;
    if (referrer && new URL(referrer).hostname === currentDomain) {
      router.back();
    } else {
      router.push(paths.dashboard.vendors.root());
    }
    setOpen(false);
  };

  return (
    <Modal
      open={open}
      modal
      // autoClose={false}
      className='scrollbar-none bg-surface-primary p-0'
      hideTitle
      hideCloseButton
      fullScreen
      title={t('title')}
      toggleModal={handleBack}
    >
      <div className='scrollbar-none h-full'>
        <FullscreenModalHeader
          backUrl={paths.dashboard.vendors.root()}
          title={t('title')}
          onClose={() => setOpen(false)}
        />
        <div className='max-md:p-6 max-sm:p-4'>
          <RequestQuoteUploadForm />
        </div>
      </div>
    </Modal>
  );
};
