'use client';

import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPSlot } from '@/components/ui/input-otp';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';

export const ResetPIN = ({
  onCancel,
  onSave
}: {
  onCancel?: () => void;
  onSave?: () => void;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('settings.personal.security.reset_pin');
  const [otp, setOtp] = useState('');

  async function handleSubmit() {
    startTransition(async () => {
      try {
        // logger({ data });
        // toast.success('res.message');
        onSave();
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  return (
    <>
      <form onSubmit={handleSubmit} className='mx-auto w-full space-y-6'>
        <div className='mx-auto max-w-xs space-y-6 text-center text-grey-800'>
          <p className='text-sm font-medium text-grey-800'>
            {t('description', { email: 'alexander@example.com' })}
          </p>
        </div>

        <InputOTP
          containerClassName='justify-around pb-4 max-w-sm mx-auto md:px-8'
          maxLength={6}
          patternType={'numeric'}
          value={otp}
          onChange={setOtp}
        >
          <>
            {[...Array(6)].map((_, i) => (
              <InputOTPSlot
                key={i}
                className='h-12 w-12 rounded-lg border text-xl font-medium text-grey-800'
                index={i}
              />
            ))}
          </>
        </InputOTP>

        <div className='flex items-center justify-end gap-2 border-t border-divider-primary pt-4'>
          <Button
            type='button'
            onClick={onCancel}
            variant='outline'
            disabled={loading}
          >
            {t('form.button.cancel')}
          </Button>

          <Button
            disabled={otp.length < 6 || loading}
            loading={loading}
            type='submit'
            className='min-w-32'
          >
            {t('form.button.submit')}
          </Button>
        </div>
      </form>
    </>
  );
};
