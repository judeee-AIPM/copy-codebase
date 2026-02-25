'use client';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';

import EmptySateIcon from '../assets/empty.svg';

export default function EmptyCustomersState() {
  const t = useTranslations('customers.table.empty');
  const isMobile = useIsMobile();
  const router = useRouter();

  return (
    <div
      className={cn(
        'flex',
        isMobile ? 'h-[calc(100dvh-210px)]' : 'h-[calc(100dvh-140px)]'
      )}
    >
      <div className='m-auto w-fit space-y-4'>
        <div className='mx-auto mb-2 w-fit'>
          <EmptySateIcon />
        </div>
        <div className='text-center'>
          <h2 className='text-xl font-semibold'>{t('title')}</h2>
          <p className='text-sm font-medium text-grey-600'>
            {t('description')}
          </p>
        </div>
        <div className='mx-auto mb-2 w-fit'>
          <Button
            onClick={() => router.push('/customers/add')}
            variant='outline'
            size='sm'
            className=''
          >
            {t('button')}
          </Button>
        </div>
      </div>
    </div>
  );
}
