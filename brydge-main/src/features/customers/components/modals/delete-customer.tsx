import { ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { mutate } from 'swr';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { useBusiness } from '@/store';

import { deleteCustomer } from '../../api';

interface DeleteCustomerConfirmationModalProps {
  customerId: string;
  trigger: ReactNode;
  onSuccess?: VoidFunction;
}

export const DeleteCustomerConfirmationModal = ({
  customerId,
  trigger,
  onSuccess
}: DeleteCustomerConfirmationModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const business = useBusiness((state) => state.business);

  const t = useTranslations('customers.customer_details');

  async function handleDeleteCustomer() {
    try {
      setIsLoading(true);
      await deleteCustomer(customerId);
      mutate(`/customers/business/${business.id}`);
      toast.success(t('delete_customer_modal.toast.success'));
    } catch {
      // logger({ error });
    } finally {
      setOpen(false);
      onSuccess?.();
      setIsLoading(false);
    }
  }
  return (
    <Modal
      open={open}
      toggleModal={setOpen}
      title={t('delete_customer_modal.title')}
      trigger={trigger}
      footer={
        <div className='flex items-center justify-end gap-3'>
          <Button variant='outline'>
            {t('delete_customer_modal.button.cancel')}
          </Button>
          <Button
            onClick={handleDeleteCustomer}
            loading={isLoading}
            variant='outline'
            className='border-0 shadow-none'
          >
            <p className='text-error-primary'>
              {t('delete_customer_modal.button.delete_customer')}
            </p>
          </Button>
        </div>
      }
    >
      <p className='text-sm font-medium text-grey-600'>
        {t('delete_customer_modal.description')}
      </p>
    </Modal>
  );
};
