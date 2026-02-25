'use client';

import { useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';

export const RemoveDirector = ({
  onCancel,
  onSave
}: {
  onCancel?: () => void;
  onSave?: () => void;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations(
    'settings.business.directors.onboard.remove_director'
  );

  async function handleSubmit() {
    startTransition(async () => {
      try {
        toast.success(t('notification.success'));
        onSave();
      } catch {
        toast.error(t('notification.error'));
      }
    });
  }

  return (
    <div className='w-full space-y-8'>
      <div className='space-y-6'>
        <p className='font-mdeium text-sm text-grey-600'>{t('description')}</p>
      </div>

      <div className='flex items-center justify-end gap-2'>
        <Button
          type='button'
          onClick={onCancel}
          variant='outline'
          disabled={loading}
        >
          {t('form.button.cancel')}
        </Button>

        <Button
          onClick={handleSubmit}
          variant='outline'
          loading={loading}
          className='min-w-32 text-error-primary'
        >
          {t('form.button.submit')}
        </Button>
      </div>
    </div>
  );
};
