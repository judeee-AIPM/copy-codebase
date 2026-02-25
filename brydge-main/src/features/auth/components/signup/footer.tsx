import Link from 'next/link';
import React from 'react';

import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';

export const LoginText = () => {
  const t = useTranslations('auth.links');
  return (
    <p className='text-center text-sm font-medium text-grey-700'>
      {t('have_account')}
      <Button
        asChild
        type='button'
        variant={'link'}
        className='px-1 text-brand-primary'
      >
        <Link href={paths.auth.login()}>{t('sign_in')}</Link>
      </Button>
    </p>
  );
};

export const Agreement = () => {
  const t = useTranslations('auth.signup.agreement');
  return (
    <p className='pb-6 text-xs leading-snug text-grey-400'>
      {t('click')}
      <Button
        asChild
        variant='link'
        className='min-h-0 px-1 py-0 font-normal text-brand-primary'
        size='sm'
      >
        <Link href={paths.public.terms()}>{t('terms')}</Link>
      </Button>
      {t('identify')}{' '}
      <Button
        asChild
        variant='link'
        className='min-h-0 px-1 py-0 font-normal text-brand-primary'
        size='sm'
      >
        <Link href={paths.public.privacy()}>{t('privacy_policy')}</Link>
      </Button>
    </p>
  );
};
