'use client';

import { zodResolver } from '@hookform/resolvers/zod';
// import { ta } from 'date-fns/locale';
import { PercentIcon } from 'lucide-react';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { mutate } from 'swr';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel
} from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { useBusiness } from '@/store';

import { createTax } from '../../api';
import { createTaxFormSchema, CreateTaxFormValue } from '../../schemas';

export const CreateTaxForm = ({ onCancel }: { onCancel?: () => void }) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('invoices.new_tax.new_tax_form');
  const business = useBusiness((state) => state.business);

  const defaultValues = {
    tax_title: '',
    tax_rate: 0,
    tax_type: '',
    business_id: business?.id
  };

  const form = useForm<CreateTaxFormValue>({
    resolver: zodResolver(createTaxFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      ...defaultValues
    }
  });

  function handleSubmit(data: CreateTaxFormValue) {
    startTransition(async () => {
      try {
        // logger({ data });
        const res = await createTax(data);
        mutate(`/invoices/taxes/${business.id}`);
        toast.success(res.message);
        onCancel?.();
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
          <div className='space-y-8'>
            <InputField<CreateTaxFormValue>
              control={form.control}
              label={t('form.title.label')}
              placeholder={t('form.title.placeholder')}
              name='tax_title'
              disabled={loading}
            />

            <InputField<CreateTaxFormValue>
              control={form.control}
              label={t('form.rate.label')}
              name='tax_rate'
              endIcon={<PercentIcon className='h-4 w-4' />}
              type='number'
              disabled={loading}
            />

            <FormField
              control={form.control}
              name='tax_type'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('form.type.label')}</FormLabel>
                  <Select
                    disabled={false}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className='bg-white'>
                        <SelectValue placeholder={t('form.type.placeholder')} />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      <SelectItem value='percent'>Percentage</SelectItem>
                      <SelectItem value='fixed'>Fixed</SelectItem>
                    </SelectContent>
                  </Select>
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
