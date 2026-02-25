'use client';

import React, { useState } from 'react';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';
import { useUser } from '@/store';

import { ChangePassword } from '../change-password';
import { ChangePIN } from '../change-pin';
import { ResetPIN } from '../reset-pin';
import { UpdateProfile } from '../update-profile';

export const PersonalSettingsProfile = () => {
  const t = useTranslations('settings.personal.profile');
  const [openModal, setOpenModal] = useState(false);
  const user = useUser((state) => state.user);
  return (
    <div className='rounded-lg border bg-white shadow-sm'>
      <div className='divide-y divide-divider-primary/75 text-sm text-grey-800'>
        <div className='flex items-center justify-between gap-4 px-4 py-3'>
          <h2 className='text-base font-semibold capitalize'>{t('title')}</h2>
          <Modal
            open={openModal}
            toggleModal={setOpenModal}
            title={t('update_profile.title')}
            trigger={<Button variant='outline'>{t('button.update')}</Button>}
          >
            <UpdateProfile
              onSave={() => setOpenModal(false)}
              onCancel={() => setOpenModal(false)}
            />
          </Modal>
        </div>

        <div className='flex items-center justify-between gap-4 p-4'>
          <p className='font-medium'>{t('name')}</p>
          <p className='text-right'>
            {user?.first_name} {user?.last_name}
          </p>
        </div>
        <div className='flex items-center justify-between gap-4 p-4'>
          <p className='font-medium'>{t('email_address')}</p>
          <p className='text-right'>{user?.email}</p>
        </div>
        <div className='flex items-center justify-between gap-4 p-4'>
          <p className='font-medium'>{t('mobile_number')}</p>
          <p className='text-right'>{user?.phone_number}</p>
        </div>
      </div>
    </div>
  );
};

type ModalType = 'change-password' | 'change-pin' | 'reset-pin' | null;

export const PersonalSettingsSecurity = () => {
  const t = useTranslations('settings.personal.security');
  const [openModal, setOpenModal] = useState(false);
  const [modalType, setModalType] = useState<ModalType>(null);

  function handleOpenModal(type: ModalType) {
    setModalType(type);
    setOpenModal(true);
  }

  function handleCloseModal() {
    setOpenModal(false);
    // setModalType(null);
  }

  function rendeModal(type: ModalType) {
    switch (type) {
      case 'change-password':
        return {
          component: (
            <ChangePassword onSave={() => {}} onCancel={handleCloseModal} />
          ),
          title: t('change_password.title')
        };
      case 'change-pin':
        return {
          component: (
            <ChangePIN
              onResetPin={() => handleOpenModal('reset-pin')}
              onSave={() => {}}
              onCancel={handleCloseModal}
            />
          ),
          title: t('change_pin.title')
        };
      case 'reset-pin':
        return {
          component: <ResetPIN onSave={() => {}} onCancel={handleCloseModal} />,
          title: t('reset_pin.title')
        };

      default:
        return {
          title: '',
          component: <div />
        };
    }
  }

  return (
    <>
      <div className='h-auto rounded-lg border bg-white shadow-sm'>
        <div className='divide-y divide-divider-primary/75 text-sm text-grey-800'>
          <div className='flex items-center justify-between gap-4 p-4 py-5'>
            <h2 className='text-base font-semibold capitalize'>{t('title')}</h2>
          </div>

          <div className='flex items-center justify-between gap-4 px-4 py-3'>
            <p className='font-medium'>{t('password')}</p>
            <Button
              onClick={() => handleOpenModal('change-password')}
              variant='outline'
            >
              {t('button.change_password')}
            </Button>
          </div>

          <div className='flex items-center justify-between gap-4 px-4 py-3'>
            <p className='font-medium'>{t('pin')}</p>
            <Button
              onClick={() => handleOpenModal('change-pin')}
              variant='outline'
            >
              {t('button.change_pin')}
            </Button>
          </div>
        </div>
      </div>

      <Modal
        containerClassName='max-w-lg'
        open={openModal}
        toggleModal={setOpenModal}
        title={rendeModal(modalType).title}
      >
        {rendeModal(modalType).component}
      </Modal>
    </>
  );
};
