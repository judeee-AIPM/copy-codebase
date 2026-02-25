'use client';

import { Skeleton } from '@/components/ui/skeleton';

export function PartnersCardSkeleton() {
  return (
    <div className='flex min-h-64 flex-col justify-between gap-6 rounded-lg bg-surface-alternate p-4'>
      <Skeleton className='h-6 w-1/2' />
      <div className='space-y-2'>
        {[...Array(2).keys()].map((i) => (
          <div key={i + 't'} className='flex items-center justify-between'>
            <Skeleton className='h-3 w-1/4' />
            <Skeleton className='h-3 w-1/3' />
          </div>
        ))}
      </div>
      <div className='space-y-8'>
        {[...Array(2).keys()].map((i) => (
          <div className='space-y-3' key={i + 'r'}>
            <Skeleton className='h-3 w-10' />
            <div className='space-y-2'>
              {[...Array(3).keys()].map((i) => (
                <Skeleton className='h-2 w-2/3' key={i} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <Skeleton className='h-10 w-full' />
    </div>
  );
}
