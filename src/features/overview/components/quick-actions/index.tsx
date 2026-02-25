import Link from 'next/link';
import React from 'react';

import { QuickActionsList } from '@/constants/quick-actions';
import { useTranslations } from '@/i18n';

export const QuickActions = () => {
  const t = useTranslations('dashboard.quick_actions');

  return (
    <div className='hidden flex-wrap items-center justify-center gap-6 p-4'>
      {QuickActionsList(t).map((item) => {
        return (
          <div
            key={item.url}
            className='flex flex-col items-center gap-2 text-center'
          >
            <Link
              href={item.url}
              className='flex h-[60px] w-[60px] items-center justify-center rounded-full bg-brand-primary'
            >
              <item.icon className='h-6 w-6 text-white' />
            </Link>
            <p className='text-sm font-medium'>{item.title}</p>
          </div>
        );
      })}
    </div>
  );
};
