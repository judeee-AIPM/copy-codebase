'use client';

import React, { useState } from 'react';

import { useMultistepForm } from '@/hooks/use-multistep-form';

import { CreateNewPasswordForm } from './create-new-password-form';
import { EmailVerificationForm } from './email-verification-form';
import { ForgotPasswordForm } from './forgot-password-form';
import { CreateNewPasswordSuccess } from './success';

const FormSteps = [
  ForgotPasswordForm,
  CreateNewPasswordForm,
  EmailVerificationForm,
  CreateNewPasswordSuccess
];

export const ForgotPassword = () => {
  const [formValues, setFormValues] = useState({
    user_id: '',
    otp: '',
    password: '',
    email: ''
  });

  const { step, isFirstStep, isLastStep, next, back } = useMultistepForm(
    FormSteps,
    0
  );

  const Form = step;

  return (
    <div>
      <Form
        initialData={formValues}
        onNext={(data) => {
          setFormValues((prev) => ({ ...prev, ...data }));
          next();
        }}
        onPrevious={back}
        isFirstStep={isFirstStep}
        isLastStep={isLastStep}
      />
    </div>
  );
};
