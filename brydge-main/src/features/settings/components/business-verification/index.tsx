'use client';

import { ArrowLeftIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { paths } from '@/config/paths';
import { useMultistepForm } from '@/hooks/use-multistep-form';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { useBusiness } from '@/store';
import { StatusProps } from '@/types';

import { AwaitingApproval } from './awaiting-approval';
import { BusinessAddressForm } from './business-address';
import { BusinessDetailsForm } from './business-details';
import { OwnershipDetailsForm } from './ownership-details';
import { ReviewAndFinish } from './review';
import {
  InitialData,
  InitialDataType,
  ProgressIndicator,
  StepType
} from './stepper';

// import { BusinessTypeForm } from './business-type';

export const FormSteps = (
  i18n: TFunction<'settings.business_verification.steps'>
): StepType[] => [
  {
    name: i18n('business_address.title'),
    description: i18n('business_address.description'),
    component: BusinessAddressForm
  },
  {
    name: i18n('business_details.title'),
    description: i18n('business_details.description'),
    component: BusinessDetailsForm
  },
  {
    name: i18n('ownership_details.title'),
    description: i18n('ownership_details.description'),
    component: OwnershipDetailsForm
  },
  {
    name: i18n('review_finish.title'),
    description: '',
    component: ReviewAndFinish
  }
];

export const BusinessVerification = ({ onBack }: { onBack?: () => void }) => {
  const router = useRouter();
  const t = useTranslations('settings.business_verification');
  const ts = useTranslations('settings.business_verification.steps');
  const business = useBusiness((state) => state.business);
  const [status, setStatus] = useState<StatusProps>(
    business?.verification_status ? 'success' : 'idle'
  );

  const [formValues, setFormValues] = useState<InitialDataType>({
    ...InitialData
  });

  const { currentStepIndex, step, isFirstStep, isLastStep, next, goTo, back } =
    useMultistepForm<StepType>(FormSteps(ts), 0);

  const Form = step.component;

  const handleBack = () => {
    const referrer = document.referrer;
    const currentDomain = window.location.hostname;
    if (referrer && new URL(referrer).hostname === currentDomain) {
      router.back();
    } else {
      router.push(paths.dashboard.overview.root());
    }
    onBack?.();
  };

  return (
    <div className='h-full'>
      <div className='sticky top-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b bg-surface-primary px-4 py-3'>
        <div className='flex items-center gap-2'>
          <Button variant='ghost' onClick={handleBack}>
            <ArrowLeftIcon />
            {t('button.back')}
          </Button>
          <Separator orientation='vertical' className='h-6' />
          <h2 className='whitespace-nowrap px-2 font-semibold text-grey-800'>
            {t('title')}
          </h2>
        </div>
      </div>

      {status === 'success' && <AwaitingApproval />}

      {status === 'idle' && (
        <div className='flex flex-wrap gap-4 p-4 md:p-6 lg:flex-nowrap lg:gap-16'>
          <div className='sticky top-[4.05rem] z-10 h-fit min-w-96 flex-1 lg:top-20 lg:max-w-sm'>
            <ProgressIndicator
              steps={FormSteps(ts)}
              activeIndex={currentStepIndex}
            />
          </div>

          <div className='w-full lg:max-w-screen-sm'>
            <Form
              initialData={formValues}
              onNext={(data) => {
                setFormValues((prev) => ({ ...prev, ...data }));
                if (isLastStep) {
                  setStatus('success');
                  // handleSubmit();
                  return;
                }
                next();
              }}
              goTo={goTo}
              onPrevious={(data) => {
                setFormValues((prev) => ({ ...prev, ...data }));
                back();
              }}
              isFirstStep={isFirstStep}
              isLastStep={isLastStep}
            />
          </div>
        </div>
      )}
    </div>
  );
};
