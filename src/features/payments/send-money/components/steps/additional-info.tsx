import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';
import useSWR from 'swr';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { FileUploadField } from '@/features/settings/components/business-verification/upload-file';
import { getBusinessWallets } from '@/features/wallets/api/wallets';
import { useTranslations } from '@/i18n';
import { formatCurrencyWithSymbol } from '@/lib/currency';
// import { logger } from '@/lib/utils';
import { useBusiness } from '@/store';
import { StepProps } from '@/types';

import {
  additionalInformationFormSchema,
  AdditionalInformationFormValue
} from '../../../schemas';
import {
  AMOUNT_TO_REQUEST_FOR_PAYMENT_DOCUMENTS,
  isDocumentationRequired,
  validateAdditionalInformation
} from '../../../utils';

// import { Currencies } from '@/types/currency';

// import { PaymentTypes } from '../../../types/enums';

export default function AdditionalInfo({
  onPrevious,
  onNext,
  initialData
}: StepProps) {
  const t = useTranslations('payments.send-money.steps.additional_info');
  const defaultValues: Partial<AdditionalInformationFormValue> = {
    ...(initialData?.additionalInfo ?? {})
  };

  const formRef = useRef<HTMLFormElement>(null);

  // Safely derive payment method currency and wallet currency
  const pmCurrency = useMemo(
    () =>
      (initialData?.paymentMethod as any)?.currency ??
      (initialData?.paymentMethod as any)?.local_currency ??
      null,
    [initialData]
  );

  const business = useBusiness((state) => state.business);
  const { data: wallets } = useSWR(
    business?.id ? `/wallets/business/${business.id}` : null,
    () => getBusinessWallets(business.id)
  );

  const fallbackWalletCurrency = wallets?.data?.[0]?.currency ?? null;
  const walletCurrency =
    (initialData as any)?.amount?.wallet?.currency ?? fallbackWalletCurrency;

  const form = useForm<AdditionalInformationFormValue>({
    resolver: zodResolver(additionalInformationFormSchema),
    mode: 'onChange',
    defaultValues: {
      ...defaultValues
    }
  });

  function handleNext(data: AdditionalInformationFormValue) {
    // logger(data);
    onNext({ additionalInfo: data });
  }

  return (
    <Form {...form}>
      <form
        ref={formRef}
        onSubmit={form.handleSubmit(handleNext)}
        className='max-md:px-4 md:space-y-8'
      >
        <h1 className='text-2xl font-semibold capitalize tracking-tighter text-grey-800 max-md:hidden lg:text-[28px]'>
          {t('title')}
        </h1>
        <div className='space-y-6'>
          <FormField
            control={form.control}
            name='description'
            render={({ field }) => (
              <FormItem>
                <div className='flex items-center justify-between'>
                  <FormLabel className='text-sm capitalize'>
                    {t('form.description.label')}
                  </FormLabel>
                </div>
                <FormControl>
                  <Textarea
                    className='bg-white'
                    placeholder={t('form.description.placeholder')}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {(pmCurrency && walletCurrency && pmCurrency !== walletCurrency) ||
          isDocumentationRequired(
            (initialData as any)?.amount?.destinationAmount ?? 0,
            pmCurrency ?? walletCurrency
          ) ? (
            <div className='border-t border-divider-primary py-6'>
              <div className='mb-2 rounded-lg border border-divider-primary bg-surface-secondary p-3'>
                {pmCurrency &&
                walletCurrency &&
                pmCurrency !== walletCurrency ? (
                  <p className='text-xs font-medium text-grey-600'>
                    {t('supporting_docs.cross_border.requirement')}{' '}
                    <strong>{pmCurrency}</strong>{' '}
                    {t('supporting_docs.cross_border.payment_type')}
                  </p>
                ) : (
                  <p className='text-xs font-medium text-grey-600'>
                    {t('supporting_docs.local.amount')}{' '}
                    <span className='font-semibold text-grey-800'>
                      {formatCurrencyWithSymbol(
                        AMOUNT_TO_REQUEST_FOR_PAYMENT_DOCUMENTS,
                        pmCurrency ?? walletCurrency ?? 'NGN'
                      )}
                    </span>
                    {t('supporting_docs.local.doc_type')}
                  </p>
                )}
              </div>

              {/* <FileInputField<AdditionalInformationFormValue>
                control={form.control}
                label=''
                name='transactionDocuments'
                disabled={false}
                className='bg-white'
              /> */}
              <FileUploadField<AdditionalInformationFormValue>
                control={form.control}
                label={''}
                name='transactionDocuments'
                disabled={false}
              />
            </div>
          ) : null}

          <div className='mt-4 flex items-center justify-between gap-3 max-sm:flex-col-reverse'>
            <Button variant='outline' className='w-full' onClick={onPrevious}>
              {t('button.back')}
            </Button>
            <Button
              disabled={
                !validateAdditionalInformation(
                  form.watch(),
                  (initialData as any)?.amount?.destinationAmount ?? 0,
                  pmCurrency ?? walletCurrency
                )
              }
              className='w-full'
              type='submit'
            >
              {t('button.review')}
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
}
