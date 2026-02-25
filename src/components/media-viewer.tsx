'use client';
import { Loader2Icon } from 'lucide-react';
import Image from 'next/image';
import { ReactNode, useEffect, useState } from 'react';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';

type MediaViewerProps = {
  fileUrl: string;
  trigger?: ReactNode;
};

export const MediaViewer = ({ fileUrl, trigger }: MediaViewerProps) => {
  const [status, setStatus] = useState('loading');
  const [open, setOpen] = useState(false);

  const t = useTranslations('common.media_viewer_modal');

  useEffect(() => {
    if (open) {
      setStatus('loading');
    }
  }, [open]);

  return (
    <Modal
      open={open}
      toggleModal={setOpen}
      title={t('title')}
      trigger={
        trigger ?? (
          <Button variant='outline' size='sm'>
            {t('view')}
          </Button>
        )
      }
    >
      <div>
        {status === 'loading' ? (
          <div className='mx-auto w-fit py-20'>
            <Loader2Icon
              className='mx-auto size-10 animate-spin'
              strokeWidth={1}
            />
          </div>
        ) : status === 'error' ? (
          <div>
            <div className='mx-auto w-fit p-8 text-center text-red-400'>
              <div className='text-2xl'>⚠️</div>
              <p className='text-sm'>{t('error')}</p>
            </div>
          </div>
        ) : null}

        <Image
          src={fileUrl}
          alt='Uploaded Document'
          width={600}
          height={600}
          className={`mx-auto max-h-96 max-w-full rounded ${status !== 'loaded' ? 'h-0 opacity-0' : 'opacity-100'}`}
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
        />
      </div>
    </Modal>
  );
};
