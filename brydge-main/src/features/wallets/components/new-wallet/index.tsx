'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import useSWR, { mutate } from 'swr';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { SelectOption } from '@/components/ui/select';
import { toast } from '@/components/ui/toast';
import countries from '@/constants/countries';
// import { supportedCurrencies } from '@/constants/currencies';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { useBusiness } from '@/store';
import { StatusProps } from '@/types';

import { getWalletCurrencies, requestWallet } from '../../api';
import {
  CreateNewWalletFormValue,
  createNewWalletFormSchema
} from '../../schemas';

import { NewWalletSuccess } from './success';

export const NewWalletForm = ({
  onCancel,
  setStatus,
  status
}: {
  onCancel?: () => void;
  status: StatusProps;
  setStatus?: (status: StatusProps) => void;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('wallets.new_wallet');
  const business = useBusiness((state) => state.business);

  const { data: currencies } = useSWR(
    `/wallets/currencies`,
    getWalletCurrencies
  );

  const form = useForm<CreateNewWalletFormValue>({
    resolver: zodResolver(createNewWalletFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      currency_id: ''
    }
  });

  async function handleSubmit(data: CreateNewWalletFormValue) {
    startTransition(async () => {
      try {
        const res = await requestWallet({ ...data, business_id: business.id });
        mutate(`/wallets/business/${business.id}`);
        toast.success(res.message);
        setStatus('success');
      } catch (error) {
        toast.error(error.message);
        setStatus('error');
      }
    });
  }

  if (status === 'success') {
    const currencyId = form.getValues('currency_id');
    const country = countries?.find((c) => c.code === currencyId);
    return (
      <NewWalletSuccess data={{ code: country?.code }} onCancel={onCancel} />
    );
  }

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className='w-full space-y-8'
        >
          <div className='space-y-8 pb-8'>
            <FormField
              control={form.control}
              name={'currency_id'}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-sm font-semibold'>
                    {t('form.account.label')}
                  </FormLabel>

                  {currencies?.data && (
                    <FormControl>
                      <SelectOption
                        placeholder={t('form.account.placeholder')}
                        options={currencies?.data?.map((cur) => {
                          const country = countries?.find(
                            (c) => c.code === cur.currency
                          );
                          return {
                            label: (
                              <div
                                key={cur.id}
                                className='flex items-center gap-1.5 px-1.5 text-left'
                              >
                                <div className='flex min-w-14 items-center gap-1.5'>
                                  <span>{country?.icon ?? ''}</span>
                                  <p className='text-xs font-medium text-grey-700'>
                                    {country?.name ?? cur.currency}
                                  </p>
                                </div>
                                <p className='text-xs font-medium text-grey-700'>
                                  <span>{cur.currency}</span>
                                </p>
                              </div>
                            ),
                            value: cur.id
                          };
                        })}
                        onChange={field.onChange}
                        value={field.value}
                        modal={true}
                        // renderValue={() => (
                        //   <p className='text-sm font-medium text-grey-700'>
                        //     Omega Computers | <span>+23470923232323</span>
                        //   </p>
                        // )}
                      />
                    </FormControl>
                  )}
                  <FormMessage />
                </FormItem>
              )}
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
