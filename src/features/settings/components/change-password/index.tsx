'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { PasswordRules } from '@/components/password-rules';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { useUser } from '@/store';

import { changePassword } from '../../api';
import {
  ChangePasswordFormValue,
  changePasswordFormSchema
} from '../../schemas';

export const ChangePassword = ({
  onCancel,
  onSave
}: {
  onCancel?: () => void;
  onSave?: () => void;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('settings.personal.security.change_password');
  const user = useUser((state) => state.user);

  const form = useForm<ChangePasswordFormValue>({
    resolver: zodResolver(changePasswordFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      currentPassword: '',
      newPassword: ''
    }
  });

  async function handleSubmit(data: ChangePasswordFormValue) {
    startTransition(async () => {
      try {
        const payload = {
          user_id: user?.id,
          current_password: data.currentPassword,
          new_password: data.newPassword
        };

        // logger({ payload });

        const res = await changePassword(payload);

        if (res.success) {
          toast.success(res.message || 'Password changed successfully');
          onSave?.();
        } else {
          toast.error(res.message || 'Failed to change password');
        }
      } catch (error: any) {
        toast.error(error?.message || 'An error occurred');
      }
    });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className='w-full space-y-6'
      >
        <div className='space-y-6'>
          <InputField<ChangePasswordFormValue>
            control={form.control}
            label={t('form.current_password.label')}
            type='password'
            name='currentPassword'
            disabled={loading}
          />
          <div className='space-y-3'>
            <InputField<ChangePasswordFormValue>
              control={form.control}
              label={t('form.new_password.label')}
              type='password'
              name='newPassword'
              disabled={loading}
            />
            <PasswordRules className='pt-3' value={form.watch().newPassword} />
          </div>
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
