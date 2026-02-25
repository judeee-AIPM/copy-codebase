'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import useSWR from 'swr';

import BuildingIcon from '@/assets/icons/building.svg';
import UserIcon from '@/assets/icons/user.svg';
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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';
// import { TFunction } from '@/i18n/types';
import { capitalize, cn } from '@/lib/utils';
import { StepProps } from '@/types';

import { getBusinessTypes, getCountries } from '../../api';
import {
  BusinessInformationFormValue,
  businessInformationFormSchema
} from '../../schemas/signup.schema';

import { LoginText } from './footer';

export const BusinessInformationForm = ({
  onNext,
  initialData,
  isFirstStep,
  onPrevious
}: StepProps) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('auth.signup.steps.business_info');

  const defaultValues: Partial<BusinessInformationFormValue> = {
    ...(initialData?.businessInformation ?? {})
  };

  const formRef = useRef<HTMLFormElement>(null);

  const form = useForm<BusinessInformationFormValue>({
    resolver: zodResolver(businessInformationFormSchema(t)),
    mode: 'onBlur',
    defaultValues: {
      ...defaultValues
    }
  });

  async function handleNext(data: BusinessInformationFormValue) {
    // logger({ data });
    startTransition(async () => {
      try {
        onNext({ businessInformation: data });
        // toast.success('res.message');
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

  const { data: businessTypes } = useSWR(
    '/businesses/types/get-business-types',
    getBusinessTypes
  );
  const { data: countries } = useSWR('/countries/get-countries', getCountries);

  return (
    <>
      <Form {...form}>
        <form
          ref={formRef}
          onSubmit={form.handleSubmit(handleNext)}
          className='w-full space-y-8'
        >
          <h1 className='pb-2 text-2xl font-semibold tracking-tight'>
            {t('title')}
          </h1>

          <div className='space-y-8'>
            <FormField<BusinessInformationFormValue>
              control={form.control}
              defaultValue='nga'
              name='country_iso'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('form.country.label')}</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger className='bg-white'>
                        <SelectValue
                          placeholder={t('form.country.placeholder')}
                        />
                      </SelectTrigger>
                    </FormControl>

                    <SelectContent>
                      {countries?.data?.map((country) => (
                        <SelectItem
                          key={country.country_iso}
                          value={country.country_iso}
                        >
                          {capitalize(country.country_name)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <FormMessage />
                </FormItem>
              )}
            />

            <InputField<BusinessInformationFormValue>
              name={'business_name'}
              className='bg-white'
              control={form.control}
              placeholder={t('form.name.placeholder')}
              label={t('form.name.label')}
              disabled={loading}
            />

            <FormField<BusinessInformationFormValue>
              control={form.control}
              name={'phone_number'}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-sm font-semibold'>
                    {t('form.mobile.label')}
                  </FormLabel>

                  <FormControl>
                    <PhoneInput
                      {...field}
                      // value={{ country: 'Ng', number: field.value }}
                      // className='bg-white'
                      placeholder={t('form.mobile.placeholder')}
                      disabled={loading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField<BusinessInformationFormValue>
              control={form.control}
              name='business_type'
              render={({ field }) => (
                <FormItem className='space-y-2'>
                  <FormLabel>{t('form.type.label')}</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      value={field.value}
                      className='flex flex-col gap-3'
                    >
                      {businessTypes?.data?.map((bus, index) => {
                        const Icon = bus.type.includes('llc')
                          ? BuildingIcon
                          : UserIcon;
                        return (
                          <FormItem
                            key={index}
                            className='flex items-center space-x-3 space-y-0'
                          >
                            <FormLabel
                              className={cn(
                                'flex w-full items-center gap-4 rounded-lg border bg-white p-4',
                                field.value === bus.type
                                  ? 'border-brand-primary shadow-lg shadow-[#9CDFAD]/25'
                                  : 'border-divider-primary'
                              )}
                            >
                              <div className='inline-flex flex-1 items-center gap-4'>
                                <div className='flex h-10 w-10 items-center justify-center rounded-full bg-[#F0FFF1]'>
                                  <Icon className='text-brand-primary' />
                                </div>
                                <div>
                                  <h4 className='pb-1 text-sm font-semibold text-grey-800'>
                                    {bus.name}
                                  </h4>
                                  <p className='text-sm font-normal text-grey-600'>
                                    {bus.description}
                                  </p>
                                </div>
                              </div>
                              <FormControl>
                                <RadioGroupItem
                                  value={bus.type}
                                  className='border-brand-primary'
                                />
                              </FormControl>
                            </FormLabel>
                          </FormItem>
                        );
                      })}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div>
            <div className='flex justify-between gap-4 pb-3'>
              {!isFirstStep && (
                <Button
                  onClick={handlePrevious}
                  variant='ghost'
                  disabled={loading}
                  className='w-full'
                  type='button'
                >
                  {t('form.button.submit')}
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

            <LoginText />
          </div>
        </form>
      </Form>
    </>
  );
};
