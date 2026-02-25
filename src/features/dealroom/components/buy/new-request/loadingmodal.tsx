'use client';
import { useRouter } from 'next/navigation';

import { LoaderModalIcon, SuccessModalIcon } from '@/assets/svgs';
import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';

export const LoadingModal = ({
  open,
  state,
  setOpen,
  extractedData
}: {
  open: boolean;
  state: 'loading' | 'done';
  setOpen: (open: boolean) => void;
  extractedData?: any;
}) => {
  const router = useRouter();

  const handleContinue = () => {
    // Store extracted data in sessionStorage to pass to form
    if (extractedData) {
      sessionStorage.setItem(
        'rfq_extracted_data',
        JSON.stringify(extractedData)
      );
    }
    router.push('/buy/request');
  };

  return (
    <Modal
      title={''}
      open={open}
      toggleModal={setOpen}
      autoClose={false}
      hideCloseButton={state === 'loading'}
      containerClassName='modal rounded-[20px] lg:h-[400px]'
      footer={null}
    >
      {state === 'loading' && (
        <div className='flex h-full flex-col items-center justify-center gap-8'>
          <LoaderModalIcon />
          <p className='text-md text-black'>Your document is being scanned</p>
        </div>
      )}

      {state === 'done' && (
        <div className='flex h-full flex-col items-center justify-between gap-8'>
          <div className='flex flex-col items-center justify-center gap-2'>
            <SuccessModalIcon />

            <p className='mt-4 text-center text-lg font-medium text-black lg:w-[70%]'>
              Your document has been scanned successfully
            </p>
            <p className='text-center text-sm font-[400] text-black lg:w-[70%]'>
              Please look through it and make any corrections you need to do
            </p>
          </div>

          <Button onClick={handleContinue} className='w-full'>
            Continue
          </Button>
        </div>
      )}
    </Modal>
  );
};
