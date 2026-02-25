import { CheckIcon } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';

export const AwaitingApproval = () => {
  return (
    <div className='mx-auto flex h-full min-h-[calc(100dvh-200px)] w-full max-w-lg flex-col items-center justify-center gap-6 px-4 py-10 text-center'>
      <div className='mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-green-500'>
        <CheckIcon className='text-white' size={68} />
      </div>

      <div className='space-y-2'>
        <h2 className='text-2xl font-semibold text-grey-800'>
          Awaiting Approval
        </h2>

        <p className='text-sm font-medium text-grey-600'>
          Your documents have been submitted, and your account is now awaiting
          approval. You will be notified when your account is approved.
        </p>
      </div>

      <Button variant='outline' asChild>
        <Link href={paths.dashboard.overview.root()}>Okay, got it.</Link>
      </Button>
    </div>
  );
};
