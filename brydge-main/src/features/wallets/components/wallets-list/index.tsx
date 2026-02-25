'use client';

import { Plus } from 'lucide-react';
import React, { useState } from 'react';
import useSWR from 'swr';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { supportedCurrencies } from '@/constants/currencies';
import { useTranslations } from '@/i18n';
import { useBusiness } from '@/store';
import { StatusProps } from '@/types';

import { getBusinessWallets } from '../../api';
import { NewWalletForm } from '../new-wallet';
import { WalletCard, WalletCardSkeleton } from '../wallet-card';

// import { useGetAllWallets } from '../../api/wallets';

export const WalletsList = () => {
  // const { data, isLoading } = useGetAllWallets();
  const business = useBusiness((state) => state.business);

  const { data: wallets, isLoading } = useSWR(
    business?.id ? `/wallets/business/${business.id}` : null,
    () => getBusinessWallets(business.id)
  );

  if (isLoading) {
    return (
      <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
        {[...Array(5).keys()].map((i) => (
          <WalletCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-2'>
      {wallets?.data.map((s) => {
        const currency = supportedCurrencies.find(
          (c) => c.value === s.currency
        );
        return (
          <WalletCard
            key={s.id}
            currency={{
              icon: currency?.icon,
              name: currency?.label,
              code: currency?.value
            }}
            account={s}
          />
        );
      })}
      {/* <NewWalletModal /> */}
    </div>
  );
};

export const NewWalletModal = ({ text }) => {
  const [show, setShow] = useState(false);
  const t = useTranslations('wallets.new_wallet');

  const [status, setStatus] = useState<StatusProps>('idle');

  function handleCancel(v: boolean) {
    setShow(v);
    setStatus('idle');
  }

  return (
    <Modal
      open={show}
      autoClose={false}
      toggleModal={handleCancel}
      hideTitle={status !== 'idle'}
      containerClassName={status !== 'idle' ? 'max-w-lg' : ''}
      trigger={
        <Button>
          <Plus />
          <p>{text}</p>
        </Button>
        // <Button
        //   onClick={() => setShow(true)}
        //   variant='ghost'
        //   className='`min-h-44 justify-start bg-surface-alternate p-0 focus-visible:ring-transparent'
        // >
        //   <div className='flex min-h-44 flex-col justify-between gap-4 rounded-lg p-4'>
        //     <div className='flex h-8 w-8 items-center justify-center rounded-full bg-white'>
        //       <PlusIcon />
        //     </div>

        //     <div className='space-y-1 text-left'>
        //       <p className='font-medium text-grey-800'>{t('open')}</p>
        //       <p className='text-xs text-grey-500'>
        //         {t('sub_open', { total: 20 })}
        //       </p>
        //     </div>
        //   </div>
        // </Button>
      }
      title={t('title')}
    >
      <NewWalletForm
        status={status}
        setStatus={setStatus}
        onCancel={() => handleCancel(false)}
      />
    </Modal>
  );
};
