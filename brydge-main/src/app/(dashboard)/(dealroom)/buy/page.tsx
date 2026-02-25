'use client';
import { PlusIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { PageContainer } from '@/components/layout/dashboard';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { DealroomRequestsTable } from '@/features/dealroom/components/buy';
import PaymentVerificationPrompt from '@/features/payments/components/verification-prompt';
import { useTranslations } from '@/i18n';

export default function BuyDealroom() {
  const t = useTranslations('buy_dealroom');
  const [rfqModalOpen, setRfqModalOpen] = useState(false);

  return (
    <PageContainer className='space-y-6'>
      <PaymentVerificationPrompt />
      <div className='items-baseline justify-between max-sm:space-y-3 sm:flex'>
        <div>
          <h1 className='text-2xl font-semibold'>{t('title')}</h1>
          <p className='text-sm text-grey-500'>{t('description')}</p>
        </div>
        <div className='relative'>
          <Button
            onClick={() => setRfqModalOpen(!rfqModalOpen)}
            className='max-sm:w-full'
          >
            <PlusIcon />
            <p>{t('new_request_btn')}</p>
          </Button>
          {rfqModalOpen && (
            <div className='absolute left-0 top-[120%] z-50 transition-all duration-300 ease-in-out'>
              <div className='flex flex-col gap-1 rounded-xl bg-white p-3 shadow-lg'>
                <Link
                  href={paths.dashboard.dealroom.buy.upload()}
                  className='flex w-full gap-4 text-nowrap py-2 pl-4 pr-8 text-xs hover:bg-gray-50'
                >
                  Upload RFQ
                </Link>
                <Link
                  href={paths.dashboard.dealroom.buy.request()}
                  className='flex w-full gap-4 text-nowrap py-2 pl-4 pr-8 text-xs text-grey-800 hover:bg-gray-50'
                >
                  Create New RFQ
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
      <DealroomRequestsTable />
    </PageContainer>
  );
}
