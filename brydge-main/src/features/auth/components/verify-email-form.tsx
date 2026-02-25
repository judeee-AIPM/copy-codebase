'use client';
import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPSlot } from '@/components/ui/input-otp';
import { toast } from '@/components/ui/toast';
import { paths } from '@/config/paths';

// import { verifyLogin } from '../api';

export const VerifyEmailForm = () => {
  const router = useRouter();
  const [otp, setOtp] = useState('');

  const [loading, startTransition] = useTransition();

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        // const res = await verifyLogin(otp);
        // toast.success(res.message);
        router.push(paths.dashboard.overview.root());
      } catch (error) {
        toast.error(error.message);
      }
    });
  };

  return (
    <>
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

        <div className='space-y-2.5'>
          <Button
            disabled={otp.length < 6}
            loading={loading}
            className='w-full'
            type='submit'
          >
            Continue
          </Button>
          <Button
            disabled={loading}
            variant={'secondary'}
            className='w-full'
            type='submit'
          >
            Resend code
          </Button>
        </div>
      </form>
    </>
  );
};
