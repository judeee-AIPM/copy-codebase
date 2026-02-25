/* eslint-disable react-hooks/exhaustive-deps */
'use client';
import { ArrowLeftIcon, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import useSWR from 'swr';

import FullscreenModalHeader from '@/components/fullscreen-modal-header';
import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { useIsMobile } from '@/hooks/use-mobile';
import { useMultistepForm } from '@/hooks/use-multistep-form';
import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';

import { getVendor } from '../api';

import AdditionalInfo from './components/steps/additional-info';
import Amount from './components/steps/amount';
import { PaymentMethod } from './components/steps/payment-method';
import Review from './components/steps/review';
import PayoutSuccess from './components/steps/success';
import { SelectVendor } from './components/steps/vendor';

// type Vendor = {
//   id: string;
//   name: string;
//   email: string;
//   address?: {
//     street: null | string;
//     houseNumber: null | string;
//     city: string;
//     state: string;
//     country: string;
//     zipCode: null | string;
//   };
// };
const FormSteps = [
  SelectVendor,
  PaymentMethod,
  Amount,
  AdditionalInfo,
  Review,
  PayoutSuccess
];

type SendMoneyProps = {
  vendorId?: string;
};

export const SendMoney = ({ vendorId }: SendMoneyProps) => {
  const { data: vendor } = useSWR(
    vendorId ? `/vendors/${vendorId}` : null,
    () => getVendor(vendorId)
  );
  const initialFormState = {
    vendorDetails: {},
    paymentMethod: {},
    amount: {},
    additionalInfo: {},
    transaction: {}
  };
  const [open, setOpen] = useState(true);
  const [formValues, setFormValues] = useState(initialFormState);
  const { currentStepIndex, step, isFirstStep, isLastStep, next, back, goTo } =
    useMultistepForm(FormSteps, 0);

  const Form = step;
  const t = useTranslations('payments.send-money');

  useEffect(() => {
    if (vendorId) {
      if (vendor?.data?.id) {
        setFormValues((prev) => ({
          ...prev,
          vendorDetails: {
            vendor: vendor.data
          },
          paymentMethod:
            vendor?.data?.bank_details || vendor?.data?.mobile_money_details
        }));
        goTo(2);
      }
    }
  }, [vendorId, vendor]);
  return (
    <Modal
      open={open}
      modal
      className='bg-surface-primary p-0'
      hideTitle
      hideCloseButton
      fullScreen
      title={t('title')}
    >
      <div className='h-full'>
        <div className='max-md:hidden'>
          <FullscreenModalHeader
            backUrl={paths.dashboard.payments.root()}
            title={t('title')}
            onClose={() => setOpen(false)}
          />
        </div>
        <div className='md:py-16'>
          <div className='flex items-start max-md:flex-col'>
            <StepIndicator
              currentStepIndex={currentStepIndex}
              back={back}
              onClose={() => setOpen(false)}
            />
            <div className='w-full max-md:pt-4 md:pr-5 lg:w-2/4 lg:pr-0 xl:w-[512px]'>
              <Form
                initialData={formValues}
                onNext={(data) => {
                  setFormValues((prev) => ({ ...prev, ...data }));
                  next();
                }}
                onPrevious={(data) => {
                  setFormValues((prev) => ({ ...prev, ...data }));
                  back();
                }}
                goTo={goTo}
                resetState={() => {
                  setFormValues(initialFormState);
                }}
                isFirstStep={isFirstStep}
                isLastStep={isLastStep}
              />
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

function StepIndicator({
  currentStepIndex,
  back,
  onClose
}: {
  currentStepIndex: number;
  back: VoidFunction;
  onClose: VoidFunction;
}) {
  const t = useTranslations('payments.send-money.step_indicator');
  const STEPS = [
    t('desktop.vendor'),
    t('desktop.payment_method'),
    t('desktop.amount'),
    t('desktop.additional_info'),
    t('desktop.review')
  ];

  const STEPS_MOBILE = [
    t('mobile.vendor'),
    t('mobile.payment_method'),
    t('mobile.amount'),
    t('mobile.additional_info'),
    t('mobile.review')
  ];

  const isMobile = useIsMobile();
  const router = useRouter();

  const handleBack = () => {
    const referrer = window.parent.location.href;
    const currentDomain = window.location.hostname;
    if (referrer && new URL(referrer).hostname === currentDomain) {
      router.back();
    } else {
      router.push(paths.dashboard.payments.root());
    }
    onClose();
  };
  return (
    <div className='flex w-full flex-col md:w-1/3 md:items-center'>
      {isMobile ? (
        <div className='flex items-center justify-between border py-3 pl-1 pr-4'>
          <div className='flex items-center gap-2'>
            {currentStepIndex === 5 ? (
              <Button size='sm' variant='ghost' onClick={back}>
                <ArrowLeftIcon width={24} height={24} />
              </Button>
            ) : (
              <Button variant='ghost' size='sm' onClick={handleBack}>
                <X size={20} />
              </Button>
            )}
            <h2 className='text-base font-semibold text-grey-800'>
              {STEPS_MOBILE[currentStepIndex]}
            </h2>
          </div>
          {currentStepIndex < 5 ? (
            <p className='text-sm font-medium text-grey-400'>
              {currentStepIndex + 1} of 5
            </p>
          ) : null}
        </div>
      ) : (
        <div>
          {STEPS.map((step, index) => (
            <div
              key={index}
              className={cn(
                'border-l-2 px-4 py-2 transition duration-500',
                currentStepIndex >= index
                  ? 'border-brand-primary font-medium text-grey-800'
                  : 'border-divider-primary text-grey-400'
              )}
            >
              <p className='text-sm capitalize'>{step}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
