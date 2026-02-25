'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { useBusiness } from '@/store';
import { StepProps } from '@/types';

import {
  BusinessDetailsFormValue,
  businessDetailsFormSchema
} from '../../schemas';

import { InitialDataType } from './stepper';
import { FileUploadField } from './upload-file';

export const BusinessDetailsForm = ({
  onPrevious,
  initialData,
  onNext
}: StepProps<InitialDataType>) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('settings.business_verification.business_details');

  const defaultValues: Partial<BusinessDetailsFormValue> = {
    ...(initialData?.businessDetails ?? {})
  };

  const business = useBusiness((state) => state.business);

  const form = useForm<BusinessDetailsFormValue>({
    resolver: zodResolver(businessDetailsFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      ...defaultValues
    }
  });

  async function handleSubmit(data: BusinessDetailsFormValue) {
    startTransition(async () => {
      try {
        // logger({ data });
        onNext({ businessDetails: data });
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  async function handlePrevious() {
    startTransition(async () => {
      try {
        onPrevious();
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className='w-full space-y-8'
        >
          <div className='space-y-1'>
            <h2 className='text-2xl font-semibold text-grey-800'>
              {t('title')}
            </h2>
            <p className='text-sm text-grey-600'>{t('description')}</p>
          </div>

          <div className='space-y-6'>
            <InputField<BusinessDetailsFormValue>
              control={form.control}
              label={t('form.business_name.label')}
              placeholder={t('form.business_name.placeholder')}
              name='name'
              disabled={loading}
              className='bg-white'
            />

            {business.type === 'nga_sole' && (
              <FileUploadField<BusinessDetailsFormValue>
                control={form.control}
                label={t('form.certificate.label')}
                name='cac_certificate'
                disabled={loading}
              />
            )}

            <div>
              <InputField<BusinessDetailsFormValue>
                control={form.control}
                label={t('form.reg_number.label')}
                placeholder={t('form.reg_number.placeholder')}
                name='registration_number'
                disabled={loading}
                description={t('form.reg_number.hint')}
                className='bg-white'
              />
            </div>

            <InputField<BusinessDetailsFormValue>
              control={form.control}
              label={t('form.tin.label')}
              placeholder={t('form.tin.placeholder')}
              name='tax_identification_number'
              disabled={loading}
              className='bg-white'
            />

            {business.type === 'nga_llc' && (
              <>
                <FileUploadField<BusinessDetailsFormValue>
                  control={form.control}
                  label={t('form.mou.label')}
                  name='memorandum_of_understanding'
                  disabled={loading}
                />

                <FileUploadField<BusinessDetailsFormValue>
                  control={form.control}
                  label={t('form.status_report.label')}
                  name='status_report'
                  disabled={loading}
                />
              </>
            )}

            {business.type === 'nga_sole' && (
              <FileUploadField<BusinessDetailsFormValue>
                control={form.control}
                label={t('form.utility.label')}
                name='utility_bill'
                disabled={loading}
              />
            )}
          </div>

          <div className='flex items-center justify-end gap-2 border-t border-divider-primary pt-4'>
            <Button
              type='button'
              onClick={handlePrevious}
              variant='outline'
              className='w-full'
              disabled={loading}
            >
              {t('form.button.cancel')}
            </Button>

            <Button
              disabled={!form.formState.isValid}
              loading={loading}
              type='submit'
              className='w-full'
            >
              {t('form.button.submit')}
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
};
