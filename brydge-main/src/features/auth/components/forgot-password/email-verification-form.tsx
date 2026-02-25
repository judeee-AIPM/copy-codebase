'use client';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import Image from 'next/image';
import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPSlot } from '@/components/ui/input-otp';
import { toast } from '@/components/ui/toast';
import { useCountdown } from '@/hooks/use-countdown';
import { StepProps } from '@/types';

import { resetPassword, sendResetPasswordEmail } from '../../api';
import EmailIcon from '../../assets/email.png';

export const EmailVerificationForm = ({ onNext, initialData }: StepProps) => {
  const [otp, setOtp] = useState('');
  const { timeLeft, reset, formattedTimeLeft } = useCountdown(60);

  const [loading, startTransition] = useTransition();
  const [resendLoading, startResendTransition] = useTransition();

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const res = await resetPassword({ ...initialData, otp });
        toast.success(res.message);
        onNext();
      } catch (error) {
        toast.error(error.message);
      }
    });
  };

  const handleResend = async (e: React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault();
    startResendTransition(async () => {
      try {
        const res = await sendResetPasswordEmail({ email: initialData.email });
        toast.success(res.message);
        reset();
      } catch (error) {
        toast.error(error.message);
      }
    });
  };

  return (
    <>
      <div className='w-full'>
        <div className='space-y-1 text-center text-grey-800'>
          <Image src={EmailIcon} alt='' className='mx-auto' />
          <h1 className='pb-6 text-center text-2xl font-semibold tracking-tight'>
            Email Verification
          </h1>
          <p className='text-sm font-medium text-grey-800'>
            Enter the 6-digit PIN we sent to {initialData?.email}
          </p>
        </div>
        <form onSubmit={onSubmit} className='w-full space-y-6'>
          <InputOTP
            containerClassName='justify-around md:px-8'
            maxLength={6}
            pattern={REGEXP_ONLY_DIGITS}
            value={otp}
            onChange={setOtp}
          >
            <>
              {[...Array(6)].map((slot, i) => (
                <InputOTPSlot
                  key={i}
                  className='h-12 w-12 rounded-lg border text-xl font-medium text-grey-800'
                  index={i}
                />
              ))}
            </>
          </InputOTP>

          <div className='space-y-2.5 pt-2'>
            <Button
              disabled={otp.length < 6 || loading}
              loading={loading}
              className='w-full'
              type='submit'
            >
              Submit
            </Button>
            <Button
              onClick={handleResend}
              loading={resendLoading}
              disabled={timeLeft > 0 || resendLoading || loading}
              variant={'secondary'}
              className='w-full'
              type='button'
            >
              {timeLeft > 0 ? formattedTimeLeft : 'Resend code'}
            </Button>
          </div>
        </form>
      </div>
    </>
  );
};
