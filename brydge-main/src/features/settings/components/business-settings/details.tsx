'use client';

import React, { useState } from 'react';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';
// import { UpdateBusinessAddressForm } from '../update-business-address';
import { useBusiness } from '@/store';

import { UpdateBusinessDetailsForm } from '../update-business-details';

export const BusinessDetails = () => {
  const t = useTranslations('settings.business.details');
  // const [openAddressForm, setOpenAddressForm] = useState(false);
  const [openDetailsForm, setOpenDetailsForm] = useState(false);
  const business = useBusiness((state) => state.business);

  return (
    <div className='rounded-lg border bg-white shadow-sm'>
      <div className='divide-y divide-divider-primary/75 text-sm text-grey-800'>
        <div className='flex items-center justify-between gap-4 px-4 py-3'>
          <h2 className='text-base font-semibold capitalize'>{t('title')}</h2>
          <Modal
            containerClassName='max-w-lg'
            open={openDetailsForm}
            // autoClose={false}
            toggleModal={setOpenDetailsForm}
            title={t('update_business_details.title')}
            trigger={
              <Button variant='outline'>
                {t('button.update_business_details')}
              </Button>
            }
          >
            <UpdateBusinessDetailsForm
              onSave={() => {}}
              onCancel={() => setOpenDetailsForm(false)}
            />
          </Modal>
        </div>

        <div className='flex items-center justify-between gap-4 p-4'>
          <p className='font-medium'>{t('business_name')}</p>
          <p className='text-right'>{business?.name}</p>
        </div>
        <div className='flex items-center justify-between gap-4 p-4'>
          <p className='font-medium'>{t('business_type')}</p>
          <p className='text-right'>{business?.type_name}</p>
        </div>
        {/* <div className='flex items-center justify-between gap-4 p-4'>
          <p className='font-medium capitalize'>{t('industry')}</p>
          <p className='text-right'>Agriculture</p>
        </div> */}

        {/* <div className='flex items-center justify-between gap-4 border-t p-4'>
          <div className='space-y-1'>
            <p className='font-medium'>{t('business_address')}</p>
            <p className='text-xs text-grey-500'>
              Vision Plaza, 2nd Flr Mombasa Rd, Nairobi, 20100 Kenya
            </p>
          </div>
          <Modal
            open={openAddressForm}
            toggleModal={setOpenAddressForm}
            title={t('update_business_address.title')}
            trigger={
              <Button variant='outline' className='font-normal'>
                {t('button.update_address')}
              </Button>
            }
          >
            <UpdateBusinessAddressForm
              onSave={() => {}}
              onCancel={() => setOpenAddressForm(false)}
            />
          </Modal>
        </div> */}
      </div>
    </div>
  );
};
