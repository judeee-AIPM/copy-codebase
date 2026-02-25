'use client';

import { CheckIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';
import { sleep } from '@/lib/utils';

export const AcceptOfferModal = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);

  const router = useRouter();
  const t = useTranslations('buy_dealroom.response_details.accept_offer_modal');

  async function onConfirm() {
    try {
      setIsLoading(true);
      await sleep(3000);
    } catch {
      // logger({ error });
    } finally {
      setOpen(false);
      router.push(paths.dashboard.payments.sendMoney());
      setIsLoading(false);
    }
  }
  return (
    <Modal
      open={open}
      toggleModal={setOpen}
      title={t('title')}
      trigger={
        <Button className='max-sm:w-full'>
          <CheckIcon />
          <p>{t('title')}</p>
        </Button>
      }
      footer={
        <div className='flex items-center justify-end gap-3'>
          <Button onClick={() => setOpen(false)} variant='outline'>
            {t('button.pay_later')}
          </Button>
          <Button
            onClick={onConfirm}
            loading={isLoading}
            className='border-0 shadow-none'
          >
            <p>{t('button.pay_now')}</p>
          </Button>
        </div>
      }
    >
      <p className='text-sm font-medium text-grey-600'>{t('description')}</p>
    </Modal>
  );
};
