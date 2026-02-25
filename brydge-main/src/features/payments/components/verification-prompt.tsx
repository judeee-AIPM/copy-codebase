'use client';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { Pending_Indicator } from '@/assets/svgs';
import { paths } from '@/config/paths';
import { useBusiness } from '@/store';

export default function PaymentVerificationPrompt() {
  const business = useBusiness((state) => state.business);
  const t = useTranslations('payments.verification_prompt');

  if (!business || business.verification_status === 'approved') return null;

  if (business.verification_status === 'pending') {
    return (
      <div className='mb-2 w-full rounded-xl border border-divider-primary bg-white px-4 py-3'>
        <div className='flex items-center gap-3 max-sm:flex-col'>
          <div className='flex flex-1 flex-col items-start gap-1'>
            <Pending_Indicator />
            <h3 className='mt-2 text-sm font-medium text-grey-800'>
              Business verification in review
            </h3>
            <p className='text-xs text-grey-600'>
              Thanks for submitting your documents, we&lsquo;re verifying them.
              We&lsquo;ll send you an update soon.
            </p>
          </div>
          <Link
            href={paths.dashboard.settings.verification()}
            className='rounded-[10px] border-[0.5px] border-divider-secondary px-6 py-2 text-sm font-medium text-grey-700 max-md:mt-3 max-sm:w-full'
          >
            View verification status
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className='mb-2 w-full rounded-xl border border-divider-primary bg-white px-4 py-3'>
      <div className='flex justify-between max-sm:flex-col max-sm:gap-2 sm:items-center'>
        <div className='flex flex-col'>
          <h3 className='text-sm font-medium text-grey-800'>{t('title')}</h3>
          <p className='text-xs text-grey-600'>{t('description')}</p>
        </div>
        <div>
          <Link
            href={paths.dashboard.settings.verification()}
            className='flex items-center gap-2 p-0'
          >
            <p className='!text-sm font-medium'> {t('button')}</p>
            <ArrowRight />
          </Link>
        </div>
      </div>
    </div>
  );
}
