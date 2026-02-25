import { ReactNode, useState } from 'react';
import { toast } from 'sonner';
import { mutate } from 'swr';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { useBusiness } from '@/store';

import { deleteVendor } from '../../api';

interface DeleteVendorConfirmationModalProps {
  vendorId: string;
  trigger: ReactNode;
  onSuccess?: VoidFunction;
}

export const DeleteVendorConfirmationModal = ({
  vendorId,
  trigger,
  onSuccess
}: DeleteVendorConfirmationModalProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const business = useBusiness((state) => state.business);

  const t = useTranslations('vendors.vendor_details');

  async function handleDeleteVendor() {
    try {
      setIsLoading(true);
      await deleteVendor(vendorId);
      mutate(`/vendors/business/${business.id}`);
      toast.success(t('delete_vendor_modal.toast.success'));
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
      title={t('delete_vendor_modal.title')}
      trigger={trigger}
      footer={
        <div className='flex items-center justify-end gap-3'>
          <Button variant='outline'>
            {t('delete_vendor_modal.button.cancel')}
          </Button>
          <Button
            onClick={handleDeleteVendor}
            loading={isLoading}
            variant='outline'
            className='border-0 shadow-none'
          >
            <p className='text-error-primary'>
              {t('delete_vendor_modal.button.delete_vendor')}
            </p>
          </Button>
        </div>
      }
    >
      <p className='text-sm font-medium text-grey-600'>
        {t('delete_vendor_modal.description')}
      </p>
    </Modal>
  );
};
