'use client';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';

import EmptySateIcon from '../../assets/empty.svg';

export default function EmptyVendorsState() {
  const t = useTranslations('vendors.table.empty');
  const router = useRouter();

  return (
    <div className='flex min-h-[50vh]'>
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
            onClick={() => router.push(paths.dashboard.vendors.add())}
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
