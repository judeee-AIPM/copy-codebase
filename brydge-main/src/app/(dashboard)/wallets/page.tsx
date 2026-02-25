import React from 'react';

import { PageContainer } from '@/components/layout/dashboard';
import PaymentVerificationPrompt from '@/features/payments/components/verification-prompt';
import { WalletsList } from '@/features/wallets/components';
import { NewWalletModal } from '@/features/wallets/components/wallets-list/index';
import { getTranslations } from '@/i18n';

const WalletsPage = async () => {
  const t = await getTranslations('wallets');

  return (
    <PageContainer>
      <PaymentVerificationPrompt />
      <div className='flex justify-between max-md:flex-col md:items-center'>
        <h2 className='pb-3 text-xl font-semibold leading-[32px] tracking-[-0.8px] text-grey-800'>
          {t('title')}
        </h2>

        <NewWalletModal text={t('button')} />
      </div>

      <div className='mt-4 w-full space-y-6 max-md:pt-4'>
        <WalletsList />
      </div>
    </PageContainer>
  );
};

export default WalletsPage;
