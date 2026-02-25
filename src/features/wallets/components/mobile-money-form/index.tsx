'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { PhoneInput } from '@/components/ui/phone-input';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { StatusProps } from '@/types';

import { MobileMoneyFormValue, mobileMoneyFormSchema } from '../../schemas';
import { FundAccountDataType } from '../../types';

import { MobileMoneySuccess } from './success';

export const MobileMoneyForm = ({
  onCancel,
  setStatus,
  data,
  status
}: {
  status?: StatusProps;
  onCancel?: () => void;
  setStatus?: (status: StatusProps) => void;
  data: FundAccountDataType;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('wallets.mobile_money');

  const form = useForm<MobileMoneyFormValue>({
    resolver: zodResolver(mobileMoneyFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      amount: 0,
      description: '',
      mobileNumber: ''
    }
  });

  async function handleSubmit() {
    startTransition(async () => {
      try {
        // logger({ data });
        // toast.success('res.message');
        setStatus('success');
      } catch (error) {
        toast.error(error.message);
        setStatus('error');
      }
    });
  }

  if (status === 'success') {
    return <MobileMoneySuccess onCancel={onCancel} />;
  }

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className='w-full space-y-8'
        >
          <div className='flex items-center gap-4 rounded-lg border border-divider-primary bg-surface-secondary p-4'>
            <div className='flex h-6 w-6 items-center justify-center rounded-md bg-[#DEDEDE]'>
              <InfoIcon />
            </div>
            <p className='flex-1 text-xs font-medium text-grey-700'>
              {t('description')}
            </p>
          </div>
          <div className='space-y-8'>
            <InputField<MobileMoneyFormValue>
              control={form.control}
              label={t('form.amount.label')}
              placeholder={t('form.amount.placeholder')}
              name='amount'
              type='number'
              disabled={loading}
              endIcon={
                <div className='flex h-full items-center gap-2 border-l px-2'>
                  <data.currency.icon />
                  <span className='text-xs font-medium'>
                    {data.currency.code}
                  </span>
                </div>
              }
            />

            <FormField
              control={form.control}
              name={'mobileNumber'}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-sm font-semibold'>
                    {t('form.mobile_number.label')}
                  </FormLabel>

                  <FormControl>
                    <PhoneInput
                      defaultCountry={data.currency.code.slice(0, 2)}
                      {...field}
                      placeholder={t('form.mobile_number.placeholder')}
                      disabled={loading}
                    />
                  </FormControl>
                  <FormMessage />
                  <p className='px-1 pt-1 text-xs text-grey-500'>
                    {t('form.mobile_number.description')}
                  </p>
                </FormItem>
              )}
            />

            <InputField<MobileMoneyFormValue>
              control={form.control}
              label={t('form.description.label')}
              placeholder={t('form.description.placeholder')}
              name='description'
              disabled={loading}
            />
          </div>

          <div className='flex items-center justify-end gap-2'>
            <Button
              type='button'
              onClick={onCancel}
              variant='outline'
              disabled={loading}
            >
              {t('form.button.cancel')}
            </Button>

            <Button
              disabled={!form.formState.isValid}
              loading={loading}
              type='submit'
              className='min-w-32'
            >
              {t('form.button.submit')}
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
};

const InfoIcon = () => (
  <svg
    width='2'
    height='11'
    viewBox='0 0 2 11'
    fill='none'
    xmlns='http://www.w3.org/2000/svg'
  >
    <path
      d='M1 10.7501C1.19891 10.7501 1.38968 10.6711 1.53033 10.5305C1.67098 10.3898 1.75 10.199 1.75 10.0001V4.00012C1.75 3.80121 1.67098 3.61044 1.53033 3.46979C1.38968 3.32914 1.19891 3.25012 1 3.25012C0.801088 3.25012 0.610323 3.32914 0.46967 3.46979C0.329018 3.61044 0.25 3.80121 0.25 4.00012V10.0001C0.25 10.4141 0.586 10.7501 1 10.7501ZM1 0.00012207C1.26522 0.00012207 1.51957 0.105479 1.70711 0.293015C1.89464 0.480552 2 0.734906 2 1.00012C2 1.26534 1.89464 1.51969 1.70711 1.70723C1.51957 1.89477 1.26522 2.00012 1 2.00012C0.734784 2.00012 0.48043 1.89477 0.292893 1.70723C0.105357 1.51969 0 1.26534 0 1.00012C0 0.734906 0.105357 0.480552 0.292893 0.293015C0.48043 0.105479 0.734784 0.00012207 1 0.00012207Z'
      fill='#636363'
    />
  </svg>
);
