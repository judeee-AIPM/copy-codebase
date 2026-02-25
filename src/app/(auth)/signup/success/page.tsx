import Image from 'next/image';
import Link from 'next/link';

import Logo from '@/assets/icons/logo-text-black.svg';
import ThumbsUp from '@/assets/images/auth/thumbs-up.png';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { getTranslations } from '@/i18n';

const EmailVerificationSuccessful = async () => {
  const t = await getTranslations('auth.signup');

  return (
    <div className='h-svh'>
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
      <div className='flex h-[80%] flex-col justify-center'>
        <div className='mx-auto w-full max-w-md space-y-6 max-sm:px-5'>
          <div className='space-y-2'>
            <Image
              src={ThumbsUp}
              alt='Verified'
              className='mx-auto size-[120px]'
            />
            <div className='text-center'>
              <h1 className='text-2xl font-semibold'>{t('success.title')}</h1>
              {/* <p className='text-sm font-medium text-grey-600'>
                {t('success.description')}
              </p> */}
            </div>
          </div>
          <div>
            <Link href={paths.auth.login()}>
              <Button className='w-full'>{t('success.button')}</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailVerificationSuccessful;
