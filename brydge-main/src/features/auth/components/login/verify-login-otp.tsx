import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { InputOTP, InputOTPSlot } from '@/components/ui/input-otp';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/toast';
import { paths } from '@/config/paths';
import { useCountdown } from '@/hooks/use-countdown';
import { useTranslations } from '@/i18n';
import { useUser } from '@/store';

import { resendVerifyLoginCode } from '../../api';

export const VerifyLoginOTP = ({ onLogin }: { onLogin: any }) => {
  const router = useRouter();
  const t = useTranslations('auth.login.otp_form');
  const [otp, setOtp] = useState('');
  const user = useUser((state) => state.user);

  const { timeLeft, formattedTimeLeft, reset } = useCountdown(60);

  const [resendLoading, startResendTransition] = useTransition();
  const [loading, startTransition] = useTransition();

  const handleContinue = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        const res = await onLogin(otp);
        if (res.error) {
          throw new Error(res.error.message);
        }
        toast.success(res.message);
        router.push(paths.dashboard.overview.root());
      } catch (error) {
        toast.error(error.message);
      }
    });
  };

  const handleResend = async (e: React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault();
    startResendTransition(async () => {
      try {
        const res = await resendVerifyLoginCode(user?.id);
        reset();
        toast.success(res.message);
      } catch (error) {
        toast.error(error.message);
      }
    });
  };

  return (
    <>
      <form onSubmit={handleContinue} className='w-full space-y-4'>
        <div className='space-y-6 text-center text-foreground'>
          <h1 className='text-2xl font-semibold tracking-tight'>
            {t('title')}
          </h1>
          <p className='text-sm font-medium'>
            {t('message')} {user?.email || 'your email'}
          </p>
        </div>

        <InputOTP
          containerClassName='justify-around md:px-8'
          maxLength={6}
          pattern={REGEXP_ONLY_DIGITS}
          value={otp}
          onChange={setOtp}
        >
          <>
            {[...Array(6)].map((_, i) => (
              <InputOTPSlot
                key={i}
                className='h-12 w-12 rounded-lg border bg-card text-xl font-medium text-foreground dark:bg-surface-alternate'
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
            {t('button.submit')}
          </Button>
          <Button
            onClick={handleResend}
            loading={resendLoading}
            disabled={timeLeft > 0 || resendLoading || loading}
            variant={'secondary'}
            className='w-full'
            type='button'
          >
            {timeLeft > 0 ? formattedTimeLeft : t('button.resend')}
          </Button>
        </div>
        <Separator className='bg-opacity-50' />
      </form>
    </>
  );
};
