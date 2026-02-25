import { CopyIcon } from 'lucide-react';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';
// import { TFunction } from '@/i18n/types';
import { ModalProps } from '@/types';

export default function AccountDetailsModal({
  isOpen,
  toggleOpen,
  accounts
}: ModalProps & { accounts?: any[] }) {
  const t = useTranslations('overview.account_details');
  const i18n = useTranslations();

  return (
    <>
      {accounts?.map((account, index) => (
        <Modal
          key={index}
          open={isOpen}
          title={t('title')}
          toggleModal={toggleOpen}
          footer={
            <Button
              onClick={() => {
                const textToCopy = `${account.account_name}\nBank: ${account.bank_name}\nAccount Number: ${account.account_number}`;
                navigator.clipboard.writeText(textToCopy);
                toast.success(t('toast.copied_account_details'));
              }}
            >
              {t('copy_details')}
            </Button>
          }
        >
          <div className=''>
            <div>
              <h2 className='text-base'>
                {t('greeting')} <strong>{account.account_name},</strong>
              </h2>
              <p className='text-sm font-medium text-grey-600'>
                {t('description')}
              </p>
            </div>

            <div className='mt-6 flex flex-col gap-3'>
              <div className='flex items-center justify-between px-3 py-1'>
                <h3 className='text-sm font-medium'>
                  {i18n('common.account_number')}:
                </h3>
                <div className='flex items-center gap-2'>
                  <p className='text-sm font-semibold'>
                    {account.account_number}
                  </p>
                  <CopyIcon
                    onClick={() => {
                      navigator.clipboard.writeText(account.account_number);
                      toast.success(t('toast.copied_account_number'));
                    }}
                    size={18}
                    className='cursor-pointer text-brand-primary'
                  />
                </div>
              </div>
              <div className='flex items-center justify-between px-3 py-1'>
                <h3 className='text-sm font-medium'>
                  {i18n('common.bank_name')}:
                </h3>
                <div className='flex items-center gap-2'>
                  <p className='text-sm font-semibold'>{account.bank_name}</p>
                </div>
              </div>
              <div className='flex items-center justify-between px-3 py-1'>
                <h3 className='text-sm font-medium'>
                  {i18n('common.account_name')}:
                </h3>
                <div className='flex items-center gap-2'>
                  <p className='text-sm font-semibold'>
                    {account.account_name}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Modal>
      ))}
    </>
  );
}
