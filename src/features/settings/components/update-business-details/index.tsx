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
import { SelectOption } from '@/components/ui/select';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';

import {
  UpdateBusinessDetailsFormValue,
  updateBusinessDetailsFormSchema
} from '../../schemas';

// import { logger } from '@/lib/utils';

export const UpdateBusinessDetailsForm = ({
  onCancel,
  onSave
}: {
  onCancel?: () => void;
  onSave?: () => void;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations(
    'settings.business.details.update_business_details'
  );

  const form = useForm<UpdateBusinessDetailsFormValue>({
    resolver: zodResolver(updateBusinessDetailsFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {}
  });

  async function handleSubmit() {
    startTransition(async () => {
      try {
        // logger({ data });
        // toast.success('res.message');
        onSave();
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
          <div className='space-y-6'>
            <InputField<UpdateBusinessDetailsFormValue>
              control={form.control}
              label={t('form.business_name.label')}
              placeholder={t('form.business_name.placeholder')}
              name='name'
              disabled={true}
            />

            <FormField
              control={form.control}
              name={'industry'}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-sm font-semibold'>
                    {t('form.industry.label')}
                  </FormLabel>

                  <FormControl>
                    <SelectOption
                      placeholder={t('form.industry.placeholder')}
                      options={['agriculture'].map((cur) => ({
                        label: <p>{cur}</p>,
                        value: cur
                      }))}
                      onChange={field.onChange}
                      value={field.value}
                      modal={true}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name={'type'}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-sm font-semibold'>
                    {t('form.business_type.label')}
                  </FormLabel>

                  <FormControl>
                    <SelectOption
                      placeholder={t('form.business_type.placeholder')}
                      options={['agriculture'].map((cur) => ({
                        label: cur,
                        value: cur
                      }))}
                      onChange={field.onChange}
                      value={field.value}
                      modal={true}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className='flex items-center justify-end gap-2 border-t border-divider-primary pt-4'>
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
