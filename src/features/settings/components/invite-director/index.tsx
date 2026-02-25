'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import React, { useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button, ButtonProps } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';

import {
  InviteDirectorFormValue,
  inviteDirectorFormSchema
} from '../../schemas';

// import { logger } from '@/lib/utils';

export const InviteDirector = ({
  onCancel,
  onSave,
  submitBtn
}: {
  onCancel?: () => void;
  onSave?: (data?: any) => void;
  submitBtn?: React.ReactNode;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations(
    'settings.business.directors.invited.invite_director'
  );
  const defaultValues = { email: '', firstName: '', lastName: '' };

  const form = useForm<InviteDirectorFormValue>({
    resolver: zodResolver(inviteDirectorFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      ...defaultValues
    }
  });

  async function handleSubmit(data: InviteDirectorFormValue) {
    startTransition(async () => {
      try {
        // logger({ data });
        // toast.success('res.message');
        onSave?.(data);
        form.reset(defaultValues);
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className='w-full space-y-8'
        >
          <div className='space-y-6'>
            <div className='flex items-start justify-between gap-4'>
              <InputField<InviteDirectorFormValue>
                control={form.control}
                label={t('form.first_name.label')}
                placeholder={t('form.first_name.placeholder')}
                name='firstName'
                disabled={loading}
                className='bg-white'
              />

              <InputField<InviteDirectorFormValue>
                control={form.control}
                label={t('form.last_name.label')}
                placeholder={t('form.last_name.placeholder')}
                name='lastName'
                disabled={loading}
                className='bg-white'
              />
            </div>

            <InputField<InviteDirectorFormValue>
              control={form.control}
              label={t('form.email.label')}
              placeholder={t('form.email.placeholder')}
              name='email'
              disabled={loading}
              className='bg-white'
            />
          </div>

          <div className='flex items-center justify-end gap-2 border-t border-divider-primary pt-4'>
            {onCancel && (
              <Button
                type='button'
                onClick={onCancel}
                variant='outline'
                disabled={loading}
              >
                {t('form.button.cancel')}
              </Button>
            )}

            {submitBtn ? (
              React.isValidElement<ButtonProps>(submitBtn) &&
              React.cloneElement(submitBtn, {
                type: 'submit',
                disabled: !form.formState.isValid,
                loading: loading
              })
            ) : (
              <Button
                disabled={!form.formState.isValid}
                loading={loading}
                type='submit'
                className='min-w-32'
              >
                {submitBtn || t('form.button.submit')}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </>
  );
};
