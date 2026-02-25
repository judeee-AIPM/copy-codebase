import Link from 'next/link';
import React, { Suspense } from 'react';

import Logo from '@/assets/icons/logo-text-black.svg';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { ForgotPassword } from '@/features/auth/components';
import { getTranslations } from '@/i18n';

const ForgotPasswordPage = async () => {
  const t = await getTranslations('auth.links');

  return (
    <div className='h-screen'>
      <div className='fixed top-0 flex w-full items-center justify-between bg-inherit px-6 py-6'>
        <Link href={paths.dashboard.overview.root()}>
          <Logo className='' />
        </Link>

        <div className='flex items-center gap-2 text-center text-sm'>
          <span className='font-medium'>{t('have_account')}</span>
          <Button asChild variant={'outline'} className=''>
            <Link href={paths.auth.login()}>{t('sign_in')}</Link>
          </Button>
        </div>
      </div>

      <div className='flex h-full min-h-svh items-center justify-center overflow-auto p-6 md:p-8'>
        <div className='m-auto w-full max-w-md'>
          <Suspense>
            <ForgotPassword />
          </Suspense>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
