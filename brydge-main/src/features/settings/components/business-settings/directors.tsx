'use client';

import { ClockIcon, Trash2Icon, XCircleIcon } from 'lucide-react';
import React, { useState, useEffect } from 'react';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';
import { useBusiness } from '@/store';

import { directorsList } from '../../api';
import { CancelInvite } from '../cancel-invite';
import { InviteDirector } from '../invite-director';
import { RemoveDirector } from '../remove-director';
import { ResendInvite } from '../resend-invite';

interface Director {
  id: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  email: string;
  country_iso: string;
  country_name: string;
}

export const DirectorsOnboard = () => {
  const t = useTranslations('settings.business.directors.onboard');
  const business = useBusiness((state) => state.business);
  const [openModal, setOpenModal] = useState(false);
  const [directors, setDirectors] = useState<Director[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDirectors = async () => {
      if (!business?.id) return;

      try {
        setLoading(true);
        setError(null);
        const response = await directorsList(business.id);

        if (response.data) {
          setDirectors(response.data);
        }
      } catch (err) {
        console.error('Error fetching directors:', err);
        setError('Failed to load directors');
      } finally {
        setLoading(false);
      }
    };

    fetchDirectors();
  }, [business?.id]);

  const getFullName = (director: Director) => {
    return `${director.first_name} ${director.middle_name ? director.middle_name + ' ' : ''}${director.last_name}`;
  };

  return (
    <div className='rounded-lg border bg-white shadow-sm'>
      <div className='divide-y divide-divider-primary/75 text-sm text-grey-800'>
        <div className='flex items-center justify-between gap-4 px-4 py-5'>
          <h2 className='text-base font-semibold capitalize'>{t('title')}</h2>
        </div>

        {loading ? (
          <div className='flex h-12 w-full items-center justify-center p-8'>
            {/* <p className='text-grey-600'>Loading directors...</p> */}
          </div>
        ) : error ? (
          <div className='flex items-center justify-center p-8'>
            <p className='text-error-primary'>{error}</p>
          </div>
        ) : directors.length === 0 ? (
          <div className='flex items-center justify-center p-8'>
            <p className='text-grey-600'>No directors found</p>
          </div>
        ) : (
          directors.map((director, index) => (
            <div
              key={director.id}
              className='flex items-center justify-between gap-4 border-t p-4'
            >
              <div className='space-y-1'>
                <p className='font-medium capitalize'>
                  {getFullName(director)}
                </p>
                <p className='text-xs text-grey-600'>{director.email}</p>
              </div>

              {index === 0 ? (
                <p className='text-right'>You</p>
              ) : (
                <Modal
                  containerClassName='max-w-lg'
                  open={openModal}
                  toggleModal={setOpenModal}
                  title={t('remove_director.title')}
                  trigger={
                    <Button variant='ghost' className='text-error-primary'>
                      {t('button.remove')}
                    </Button>
                  }
                >
                  <RemoveDirector
                    onSave={() => {}}
                    onCancel={() => setOpenModal(false)}
                  />
                </Modal>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

type ModalType = 'invite' | 'remove' | 'cancel' | 'resend' | null;

export const InvitedDirectors = () => {
  const t = useTranslations('settings.business.directors');
  const [openModal, setOpenModal] = useState(false);
  const [modalType, setModalType] = useState<ModalType>(null);

  function handleOpenModal(type: ModalType) {
    setModalType(type);
    setOpenModal(true);
  }

  function handleCloseModal() {
    setOpenModal(false);
  }

  function renderModal(type: ModalType) {
    switch (type) {
      case 'invite':
        return {
          component: (
            <InviteDirector onSave={() => {}} onCancel={handleCloseModal} />
          ),
          title: t('invited.invite_director.title')
        };
      case 'cancel':
        return {
          component: (
            <CancelInvite onSave={() => {}} onCancel={handleCloseModal} />
          ),
          title: t('invited.cancel_invite.title')
        };
      case 'resend':
        return {
          component: (
            <ResendInvite onSave={() => {}} onCancel={handleCloseModal} />
          ),
          title: t('invited.resend_invite.title')
        };
      case 'remove':
        return {
          component: (
            <RemoveDirector onSave={() => {}} onCancel={handleCloseModal} />
          ),
          title: t('onboard.remove_director.title')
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
      <div className='rounded-lg border bg-white shadow-sm'>
        <div className='divide-y divide-divider-primary/75 text-sm text-grey-800'>
          <div className='flex items-center justify-between gap-4 px-4 py-3'>
            <h2 className='text-base font-semibold capitalize'>
              {t('invited.title')}
            </h2>
            <Button onClick={() => handleOpenModal('invite')} variant='outline'>
              {t('invited.button.invite')}
            </Button>
          </div>

          <div className='flex items-center justify-between gap-4 border-t p-4'>
            <div className='flex flex-1 items-start gap-2'>
              <div className='space-y-1'>
                <p className='font-medium'>John Doe</p>
                <p className='text-xs text-grey-600'>johndoe@email.com</p>
              </div>
              <div className='flex items-center gap-1 py-1 text-grey-600'>
                <ClockIcon className='h-4 w-4' />
                <span className='text-xxs font-semibold uppercase leading-tight tracking-widest'>
                  Pending
                </span>
              </div>
            </div>
            <div>
              <Button onClick={() => handleOpenModal('cancel')} variant='ghost'>
                {t('invited.button.cancel')}
              </Button>
            </div>
          </div>

          <div className='flex items-center justify-between gap-4 border-t p-4'>
            <div className='flex flex-1 items-start gap-2'>
              <div className='space-y-1'>
                <p className='font-medium'>John Doe</p>
                <p className='text-xs text-grey-600'>johndoe@email.com</p>
              </div>
              <div className='flex items-center gap-1 py-1 text-error-primary'>
                <XCircleIcon className='h-4 w-4' />
                <span className='text-xxs font-semibold uppercase leading-tight tracking-widest'>
                  Declined
                </span>
              </div>
            </div>
            <div className='flex items-center gap-2'>
              <Button onClick={() => handleOpenModal('resend')} variant='ghost'>
                {t('invited.button.resend')}
              </Button>

              <Button
                onClick={() => handleOpenModal('cancel')}
                variant='ghost'
                size='icon'
                className='text-error-primary'
              >
                <Trash2Icon />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        containerClassName='max-w-lg'
        open={openModal}
        toggleModal={setOpenModal}
        title={renderModal(modalType).title}
      >
        {renderModal(modalType).component}
      </Modal>
    </>
  );
};
