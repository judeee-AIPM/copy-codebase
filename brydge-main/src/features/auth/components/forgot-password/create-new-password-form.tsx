'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import Image from 'next/image';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { PasswordRules } from '@/components/password-rules';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { StepProps } from '@/types';

import KeysIcon from '../../assets/keys.png';
import { newPasswordFormSchema, NewPasswordFormValue } from '../../schemas';

export const CreateNewPasswordForm = ({ onNext, onPrevious }: StepProps) => {
  const [loading, startTransition] = useTransition();
  const defaultValues = {
    password: ''
  };
  const form = useForm<NewPasswordFormValue>({
    mode: 'onTouched',
    resolver: zodResolver(newPasswordFormSchema),
    defaultValues
  });

  const onSubmit = async (data: NewPasswordFormValue) => {
    startTransition(() => {
      onNext({ password: data.password });
    });
  };

  return (
    <>
      <div className='w-full'>
        <div className='space-y-1 pb-8 text-grey-800'>
          <Image src={KeysIcon} alt='' className='mx-auto' />
          <h1 className='text-center text-2xl font-semibold tracking-tight'>
            Create a new password
          </h1>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className='w-full space-y-6'
          >
            <div className='space-y-3'>
              <InputField<NewPasswordFormValue>
                control={form.control}
                label={'New Password'}
                name='password'
                type='password'
                placeholder='••••••••••'
                disabled={loading}
              />
              <PasswordRules className='pt-3' value={form.watch().password} />
            </div>

            <div className='flex justify-between gap-3 max-sm:flex-wrap'>
              <Button
                variant={'secondary'}
                disabled={loading}
                onClick={onPrevious}
                className='px-6 max-sm:order-1 max-sm:w-full'
              >
                Back
              </Button>
              <Button
                disabled={!form.formState.isValid}
                loading={loading}
                className='max-sm:w-full'
                type='submit'
              >
                Continue
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </>
  );
};
