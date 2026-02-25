'use client';

import { zodResolver } from '@hookform/resolvers/zod';
// import { useRouter } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { StepProps } from '@/types';

import { sendResetPasswordEmail } from '../../api';
import {
  forgotPasswordFormSchema,
  ForgotPasswordFormValue
} from '../../schemas';

export const ForgotPasswordForm = ({ onNext }: StepProps) => {
  const router = useRouter();
  const [loading, startTransition] = useTransition();
  const defaultValues = {
    email: ''
  };
  const form = useForm<ForgotPasswordFormValue>({
    resolver: zodResolver(forgotPasswordFormSchema),
    defaultValues,
    mode: 'onTouched'
  });

  const onSubmit = (data: ForgotPasswordFormValue) => {
    startTransition(async () => {
      try {
        const res = await sendResetPasswordEmail(data);
        toast.success(res.message);
        onNext({ user_id: res.data.id, email: data.email });
      } catch (error) {
        toast.error(error.message);
      }
    });
  };

  return (
    <>
      <div className='w-full'>
        <div className='space-y-2 pb-8 text-grey-800'>
          <h1 className='text-2xl font-semibold tracking-tight'>
            Forgot your password?
          </h1>
          <p className='text-sm text-grey-600'>
            We&apos;ll send you an OTP to create a new password.
          </p>
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className='w-full space-y-8'
          >
            <div className='space-y-3'>
              <InputField<ForgotPasswordFormValue>
                control={form.control}
                label={'Email address'}
                name='email'
                placeholder='Enter your email...'
                disabled={loading}
              />
            </div>

            <div className='flex justify-between gap-3 max-sm:flex-wrap'>
              <Button
                onClick={() => router.back()}
                variant={'secondary'}
                disabled={loading}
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
                Submit
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </>
  );
};
