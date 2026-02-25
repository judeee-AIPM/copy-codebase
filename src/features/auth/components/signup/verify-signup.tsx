import Image from 'next/image';
import { useParams } from 'next/navigation';
import { useRouter } from 'next/navigation';
import { useEffect, useTransition } from 'react';

import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { paths } from '@/config/paths';
import { useCountdown } from '@/hooks/use-countdown';
import { useTranslations } from '@/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useBusiness, useUser } from '@/store';

import { resendVerifySignupCode, verifySignup } from '../../api';
import EmailIcon from '../../assets/email.png';

export const VerifySignup = () => {
  const [, startTransition] = useTransition();
  const t = useTranslations('auth.signup.otp_form');
  const user = useUser((state) => state.user);
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;
  const { login } = useAuth();

  const setUser = useUser((state) => state.setUser);
  const setBusiness = useBusiness((state) => state.setBusiness);

  const { timeLeft, formattedTimeLeft, reset } = useCountdown(60);

  const [resendLoading, startResendTransition] = useTransition();

  const handleResend = async (e: React.FormEvent<HTMLButtonElement>) => {
    e.preventDefault();
    startResendTransition(async () => {
      try {
        const res = await resendVerifySignupCode(user?.id);
        reset();
        toast.success(res.message);
      } catch (error) {
        toast.error(error.message);
      }
    });
  };

  useEffect(() => {
    const handleVerify = async () => {
      startTransition(async () => {
        try {
          const res = await verifySignup({
            token: token
          });
          setUser(res.data.user);
          setBusiness(res.data.businesses[0]);
          login({
            data: {
              email: res.data.user.email,
              name: res.data.user.first_name
            },
            token: res.data.access_token,
            refreshToken: res.data.refresh_token
          });
          toast.success(res.message || 'User verified successfully!');
          router.push(paths.dashboard.overview.root());
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : 'Verification failed. Please try again.';
          toast.error(errorMessage);
        }
      });
    };

    if (token) {
      handleVerify();
    }
  }, [token, login, router, setUser, setBusiness]);

  return (
    <>
      <div className='w-full space-y-4'>
        <div className='space-y-3 text-center text-grey-800'>
          <Image src={EmailIcon} alt='' className='mx-auto' />
          <h1 className='text-2xl font-semibold tracking-tight'>
            {t('title')}
          </h1>
          <p className='text-sm font-medium'>{t('message')}</p>
        </div>

        <div className='space-y-2.5 pt-2'>
          <Button
            onClick={handleResend}
            loading={resendLoading}
            disabled={timeLeft > 0 || resendLoading}
            variant={'secondary'}
            className='w-full'
            type='button'
          >
            {timeLeft > 0 ? formattedTimeLeft : t('button.resend')}
          </Button>
        </div>
      </div>
    </>
  );
};
