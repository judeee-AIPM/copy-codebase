'use client';
import { Plus } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { PageContainer } from '@/components/layout/dashboard';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import ExportHistoryMobileSheet from '@/features/payments/components/mobile-sheets/export-history';
import PaymentsTable from '@/features/payments/components/table';
import PaymentVerificationPrompt from '@/features/payments/components/verification-prompt';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from '@/i18n';

const WalletTransactionPage = () => {
  const t = useTranslations('payments');
  const router = useRouter();
  const isMobile = useIsMobile();

  return (
    <PageContainer>
      <div className='flex flex-col gap-4'>
        <PaymentVerificationPrompt />
        <div className='flex items-center justify-between'>
          <h1 className='text-2xl font-semibold tracking-[-0.8px] sm:text-[28px]'>
            {t('title')}
          </h1>
          {!isMobile ? (
            <Button
              onClick={() => {
                router.push(paths.dashboard.payments.sendMoney());
              }}
            >
              <Plus />
              <p>{t('button')}</p>
            </Button>
          ) : null}
        </div>

        {isMobile ? (
          <div className='flex w-full gap-2'>
            <Button
              className='flex-1'
              onClick={() => {
                router.push(paths.dashboard.payments.sendMoney());
              }}
            >
              <Plus />
              <p>{t('button')}</p>
            </Button>
            <div className='flex-1'>
              <ExportHistoryMobileSheet />
            </div>
          </div>
        ) : null}

        <PaymentsTable />
      </div>
    </PageContainer>
  );
};

export default WalletTransactionPage;
