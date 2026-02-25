'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputFieldOTP } from '@/components/ui/input-otp';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { useBusiness } from '@/store';

import { changePin } from '../../api';
import { ChangePinFormValue, changePinFormSchema } from '../../schemas';

export const ChangePIN = ({
  onCancel,
  onResetPin,
  onSave
}: {
  onCancel?: () => void;
  onSave?: () => void;
  onResetPin?: () => void;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('settings.personal.security.change_pin');
  const business = useBusiness((state) => state.business);

  const form = useForm<ChangePinFormValue>({
    resolver: zodResolver(changePinFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      currentPin: '',
      newPin: '',
      confirmNewPin: ''
    }
  });

  async function handleSubmit(data: ChangePinFormValue) {
    startTransition(async () => {
      try {
        const payload = {
          business_id: business?.id,
          current_pin: data.currentPin,
          new_pin: data.newPin
        };

        const res = await changePin(payload);

        if (res?.message?.toLowerCase().includes('success')) {
          toast.success(res.message || 'PIN changed successfully');
          onSave?.();
        } else {
          toast.error(res.message || 'Failed to change PIN');
        }
      } catch (error: any) {
        // logger(error);
        toast.error(error?.message || 'Something went wrong');
      }
    });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className='w-full space-y-10'
      >
        <div className='mx-auto max-w-sm space-y-4'>
          <InputFieldOTP<ChangePinFormValue>
            label={t('form.current_pin.label')}
            labelEnd={
              <Button
                onClick={onResetPin}
                className='px-2 text-xs font-medium text-grey-800'
                variant='link'
              >
                {t('form.current_pin.forgot_pin_link')}
              </Button>
            }
            name='currentPin'
            control={form.control}
            disabled={loading}
          />
          <InputFieldOTP<ChangePinFormValue>
            label={t('form.new_pin.label')}
            name='newPin'
            control={form.control}
            disabled={loading}
          />
          <InputFieldOTP<ChangePinFormValue>
            label={t('form.confirm_new_pin.label')}
            name='confirmNewPin'
            control={form.control}
            disabled={loading}
          />
        </div>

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
            disabled={!form.formState.isValid}
            loading={loading}
            type='submit'
            className='min-w-32'
          >
            {t('form.button.submit')}
          </Button>
        </div>
      </form>
    </Form>
  );
};
