import Link from 'next/link';
import { Suspense } from 'react';

import DarkLogo from '@/assets/icons/darklogo.svg';
import Logo from '@/assets/icons/logo-text-black.svg';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { LoginForm } from '@/features/auth/components';
import { getTranslations } from '@/i18n';

const LoginPage = async () => {
  const t = await getTranslations('auth.links');
  return (
    <div className='flex h-screen items-center justify-center p-6 md:p-8'>
      <div className='m-auto w-full max-w-md'>
        <div className='flex w-full items-center justify-center pb-8'>
          <Link href={paths.dashboard.overview.root()}>
            <Logo className='block dark:hidden' />
            <span className='hidden dark:block'>
              <DarkLogo />
            </span>
          </Link>
        </div>

        <Suspense>
          <LoginForm />
        </Suspense>

        <div className='space-y-3 pt-8'>
          <p className='flex flex-wrap items-center justify-center gap-2 text-center text-sm'>
            <span className='font-medium'>{t('new_here')} </span>
            <Button asChild variant={'outline'}>
              <Link href={paths.auth.signup()}>{t('create_account')}</Link>
            </Button>
          </p>
          <p className='text-center text-sm'>
            <span className='font-medium text-grey-400'>
              {t('trouble_logging_in')}
            </span>
            <Button
              className='px-2 text-brand-primary'
              asChild
              variant={'link'}
            >
              <Link href={'https://wa.link/grbgro'}>{t('chat')}</Link>
            </Button>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
