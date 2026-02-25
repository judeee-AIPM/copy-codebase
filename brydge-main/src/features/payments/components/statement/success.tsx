import { CheckIcon } from 'lucide-react';
import React from 'react';

import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';

export const NewWalletSuccess = ({
  onCancel,
  data
}: {
  onCancel?: () => void;
  data: { code: string };
}) => {
  const t = useTranslations('wallets.new_wallet.notification.success');

  function handleDismiss() {
    onCancel();
  }

  return (
    <div className='space-y-6 p-2 text-center'>
      <div className='space-y-5'>
        <div className='mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-primary text-white'>
          <CheckIcon />
        </div>
        <div className='space-y-2 text-center'>
          <h2 className='text-2xl font-semibold text-grey-800'>{t('title')}</h2>
          <p className='text-sm text-grey-600'>
            {t('description', { currency: data.code })}
          </p>
        </div>
      </div>

      <Button onClick={handleDismiss} variant='outline' className='w-full'>
        {t('dismiss_btn')}
      </Button>
    </div>
  );
};
