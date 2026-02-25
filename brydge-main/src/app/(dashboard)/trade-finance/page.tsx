'use client';
import dynamic from 'next/dynamic';

import { PageContainer } from '@/components/layout/dashboard';
import PaymentVerificationPrompt from '@/features/payments/components/verification-prompt';
import { useTranslations } from '@/i18n';

const TradeFinancePartnersList = dynamic(
  () => import('@/features/trade-finance/components/partners-list'),
  { ssr: false }
);

const TradeFinancePage = () => {
  const t = useTranslations('trade_finance');
  return (
    <PageContainer>
      <PaymentVerificationPrompt />
      <div>
        <h2 className='pb-1 text-xl font-semibold leading-[32px] tracking-[-0.8px] text-grey-800 max-md:hidden'>
          {t('title')}
        </h2>
        <p className='text-sm text-grey-500'>{t('description')}</p>
      </div>
      <TradeFinancePartnersList />
    </PageContainer>
  );
};

export default TradeFinancePage;
