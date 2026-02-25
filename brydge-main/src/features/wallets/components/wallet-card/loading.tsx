'use client';

import React from 'react';

import { Skeleton } from '@/components/ui/skeleton';

export const WalletCardSkeleton = () => {
  return (
    <div className='flex min-h-44 flex-col justify-between gap-4 rounded-lg bg-surface-alternate p-4'>
      <div className='flex items-center justify-between gap-2'>
        <div className='flex items-center gap-2'>
          <div className='flex h-8 w-8 items-center justify-center rounded-full'>
            <Skeleton className='h-full w-full rounded-full' />
          </div>

          <Skeleton className='h-3 w-10' />
        </div>

        <Skeleton className='h-4 w-8' />
      </div>

      <div className='flex items-center justify-between gap-2'>
        <Skeleton className='h-4 w-1/2' />

        <Skeleton className='h-6 w-1/4' />
      </div>
    </div>
  );
};
