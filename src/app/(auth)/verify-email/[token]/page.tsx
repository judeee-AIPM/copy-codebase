'use client';

import Link from 'next/link';

import Logo from '@/assets/icons/logo-text-black.svg';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { VerifySignup } from '@/features/auth/components/signup/verify-signup';

const VerifyEmailPage = () => {
  return (
    <div className=''>
      <div className='flex w-full items-center justify-between p-4 sm:px-8 sm:py-6'>
        <div className='w-full'>
          <Link href={paths.dashboard.overview.root()}>
            <Logo className='max-sm:w-24' />
          </Link>
        </div>

        <div className='flex items-center gap-2'>
          <p className='whitespace-nowrap font-medium text-grey-600 max-sm:text-sm'>
            Have an account?
          </p>

          <Link href={paths.auth.login()}>
            <Button className='max-sm:min-h-8' variant='outline'>
              Sign in
            </Button>
          </Link>
        </div>
      </div>

      <div className='flex h-[calc(100vh-150px)] items-center justify-center max-sm:px-4 sm:h-[calc(100vh-200px)]'>
        <div className='w-full max-w-md space-y-8'>
          <VerifySignup />
        </div>
      </div>
    </div>
  );
};

export default VerifyEmailPage;
