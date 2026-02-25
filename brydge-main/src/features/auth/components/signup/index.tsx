'use client';

import { useState } from 'react';

import { useMultistepForm } from '@/hooks/use-multistep-form';
import { cn } from '@/lib/utils';

import { BusinessInformationForm } from './business-information-form';
import { PersonalInformationForm } from './personal-information-form';

const FormSteps = [BusinessInformationForm, PersonalInformationForm];

export const SignupForm = () => {
  const [formValues, setFormValues] = useState({
    businessInformation: {
      business_name: '',
      country_iso: 'nga',
      business_type: '',
      phone_number: ''
    },
    personalInformation: {
      first_name: '',
      last_name: '',
      email: '',
      password: ''
    }
  });

  const { steps, currentStepIndex, step, isFirstStep, isLastStep, next, back } =
    useMultistepForm(FormSteps, 0);

  const Form = step;

  return (
    <div className='mx-auto flex min-h-[65svh] w-full max-w-screen-sm flex-col justify-between gap-10'>
      <div className='sticky top-0 z-10 bg-surface-primary p-6 md:p-10'>
        <div className='flex h-2 w-full gap-1'>
          {steps.map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-full w-full rounded-sm',
                currentStepIndex < i
                  ? 'bg-divider-secondary'
                  : 'bg-brand-primary'
              )}
            />
          ))}
        </div>
      </div>

      <div className='p-6 md:p-10'>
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
          isFirstStep={isFirstStep}
          isLastStep={isLastStep}
        />
      </div>
    </div>
  );
};
