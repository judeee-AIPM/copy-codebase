import Link from 'next/link';

import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';

import { Button } from './ui/button';

export const Agreement = ({ className = 'pb-6' }: { className?: string }) => {
  const t = useTranslations('common.agreement');
  return (
    <p className={cn(className, 'text-xs leading-snug text-grey-400')}>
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
