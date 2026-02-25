'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useRef, useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Agreement } from '@/components/agreement';
import { PasswordRules } from '@/components/password-rules';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { useUser } from '@/store';
import { StepProps } from '@/types';

import { signupUser } from '../../api';
import {
  personalInformationFormSchema,
  PersonalInformationFormValue
} from '../../schemas/signup.schema';

export const PersonalInformationForm = ({
  onNext,
  onPrevious,
  isFirstStep,
  initialData
}: StepProps) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('auth.signup.steps.personal_info');
  const setUser = useUser((state) => state.setUser);

  const router = useRouter();
  const defaultValues: Partial<PersonalInformationFormValue> = {
    ...(initialData?.personalInformation ?? {})
  };

  const formRef = useRef<HTMLFormElement>(null);

  const form = useForm<PersonalInformationFormValue>({
    resolver: zodResolver(personalInformationFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      ...defaultValues,
      email: '',
      first_name: '',
      last_name: '',
      middle_name: '',
      password: ''
    }
  });

  function handleNext(data: PersonalInformationFormValue) {
    // logger(data);
    startTransition(async () => {
      try {
        onNext({ personalInformation: data });

        const payload = {
          ...data,
          ...initialData.businessInformation,
          business_email: data.email,
          business_phone: initialData.businessInformation?.phone_number ?? '',
          business_sector: ''
        };
        const res = await signupUser(payload);
        setUser(res.data.user);
        toast.success(res.message);
        router.push(paths.auth.verifyEmail());
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  async function handlePrevious() {
    startTransition(async () => {
      try {
        onPrevious();
        // toast.success('res.message');
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  return (
    <>
      <Form {...form}>
        <form
          ref={formRef}
          onSubmit={form.handleSubmit(handleNext)}
          className='w-full space-y-4'
        >
          <h1 className='pb-6 text-2xl font-semibold tracking-tight'>
            {t('title')}
          </h1>

          <div className='space-y-8'>
            <div className='flex w-full flex-wrap items-start gap-8 sm:flex-nowrap sm:gap-4'>
              <InputField<PersonalInformationFormValue>
                control={form.control}
                label={t('form.first_name.label')}
                name={'first_name'}
                placeholder={t('form.first_name.placeholder')}
                disabled={loading}
              />
              <InputField<PersonalInformationFormValue>
                control={form.control}
                label={t('form.last_name.label')}
                name='last_name'
                placeholder={t('form.last_name.placeholder')}
                disabled={loading}
              />
            </div>

            <InputField<PersonalInformationFormValue>
              control={form.control}
              label={t('form.middle_name.label')}
              name='middle_name'
              placeholder={t('form.middle_name.placeholder')}
              disabled={loading}
            />

            <InputField<PersonalInformationFormValue>
              control={form.control}
              label={t('form.email.label')}
              name='email'
              placeholder={t('form.email.placeholder')}
              disabled={loading}
            />

            <div>
              <InputField<PersonalInformationFormValue>
                control={form.control}
                label={t('form.password.label')}
                name='password'
                type='password'
                disabled={loading}
              />

              <PasswordRules value={form.watch().password} />
            </div>
          </div>

          <div>
            <Agreement />

            <div className='flex justify-between gap-4 pb-3'>
              {!isFirstStep && (
                <Button
                  onClick={handlePrevious}
                  variant='ghost'
                  disabled={loading}
                  className='w-full'
                  type='button'
                >
                  {t('form.button.back')}
                </Button>
              )}
              <Button
                disabled={!form.formState.isValid}
                loading={loading}
                className='w-full'
                type='submit'
              >
                {t('form.button.submit')}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </>
  );
};
