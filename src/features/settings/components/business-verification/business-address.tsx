'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Country, State } from 'country-state-city';
import { useState, useTransition } from 'react';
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
// import { supportedCurrencies } from '@/constants/currencies';
// import countries from '@/constants/countries';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { StepProps } from '@/types';

import {
  BusinessAddressFormValue,
  businessAddressFormSchema
} from '../../schemas';

import { InitialDataType } from './stepper';

export const BusinessAddressForm = ({
  onPrevious,
  initialData,
  onNext
}: StepProps<InitialDataType>) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('settings.business_verification.business_address');

  const defaultValues: Partial<BusinessAddressFormValue> = {
    ...(initialData?.businessAddress ?? {})
  };

  // const countries = Country.getAllCountries();
  // const [selectedCountry, setSelectedCountry] = useState<any | null>(null);

  // const handleCountryChange = (e) => {
  //   const country = countries.find((c) => c.name === e);
  //   setSelectedCountry(country);
  // };

  const form = useForm<BusinessAddressFormValue>({
    resolver: zodResolver(businessAddressFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      ...defaultValues
    }
  });

  async function handleSubmit(data: BusinessAddressFormValue) {
    startTransition(async () => {
      try {
        // logger({ data });
        // toast.success('res.message');
        onNext({ businessAddress: data });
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

  const countries = Country.getAllCountries();
  const [selectedCountry, setSelectedCountry] = useState<any | null>(null);
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState<any | null>(null);

  const handleCountryChange = (e) => {
    const country = countries.find((c) => c.name === e);
    setSelectedCountry(country);
    setStates(State.getStatesOfCountry(country.isoCode));
    setSelectedState(null);
  };

  const handleStateChange = (e) => {
    const state = states.find((s) => s.name === e);
    setSelectedState(state);
  };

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
            {/* <FormField
              control={form.control}
              name={'country'}
              render={({ field }) => (
                <FormItem className='w-full'>
                  <FormLabel className='text-sm'>
                    {t('form.country.label')}
                  </FormLabel>
                  <FormControl>
                    <SelectOption
                      className='h-10 truncate px-4 py-2'
                      showDropdownIcon={!selectedCountry}
                      canSearch
                      options={countries?.map((cu) => ({
                        label: (
                          <div className='flex items-center gap-2 text-left'>
                            <p className='text-base font-medium'>{cu.flag}</p>
                            <p className='text-xs font-normal text-grey-500'>
                              {cu.name + ' ' + cu.isoCode}
                            </p>
                          </div>
                        ),
                        value: cu.name
                      }))}
                      onChange={(e) => {
                        field.onChange(e);
                        handleCountryChange(e);
                      }}
                      value={field.value}
                      placeholder={t('form.country.placeholder')}
                      renderValue={() => {
                        if (!selectedCountry) return null;
                        return (
                          <p className='flex items-center gap-2 text-sm font-medium text-grey-700'>
                            <span className='text-lg'>
                              {selectedCountry?.flag}
                            </span>
                            {selectedCountry?.name +
                              ' ' +
                              selectedCountry?.isoCode}
                          </p>
                        );
                      }}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            /> */}
            <FormField
              control={form.control}
              name={'country'}
              render={({ field }) => (
                <FormItem className='w-full'>
                  <FormLabel className='text-sm'>
                    {t('form.country.label')}
                  </FormLabel>
                  <FormControl>
                    <SelectOption
                      className='h-10 truncate bg-white px-4 py-2'
                      showDropdownIcon={!selectedCountry}
                      canSearch
                      options={countries?.map((cu) => ({
                        label: (
                          <div className='flex items-center gap-2 text-left'>
                            <p className='text-base font-medium'>{cu.flag}</p>
                            <p className='text-xs font-normal text-grey-500'>
                              {cu.name + ' ' + cu.isoCode}
                            </p>
                          </div>
                        ),
                        value: cu.name
                      }))}
                      onChange={(e) => {
                        field.onChange(e);
                        handleCountryChange(e);
                      }}
                      value={field.value}
                      placeholder={t('form.country.placeholder')}
                      renderValue={() => {
                        if (!selectedCountry) return null;
                        return (
                          <p className='flex items-center justify-center gap-2 text-sm font-medium text-grey-700'>
                            <span className='text-lg'>
                              {selectedCountry?.flag}
                            </span>
                            {selectedCountry?.name +
                              ' ' +
                              selectedCountry?.isoCode}
                          </p>
                        );
                      }}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <InputField<BusinessAddressFormValue>
              control={form.control}
              label={t('form.address_line1.label')}
              placeholder={t('form.address_line1.placeholder')}
              name='address_line1'
              disabled={loading}
              className='bg-white'
            />

            <InputField<BusinessAddressFormValue>
              control={form.control}
              label={t('form.address_line2.label')}
              placeholder={t('form.address_line2.placeholder')}
              name='address_line2'
              disabled={loading}
              className='bg-white'
            />

            <InputField<BusinessAddressFormValue>
              control={form.control}
              label={t('form.city.label')}
              placeholder={t('form.city.placeholder')}
              name='city'
              disabled={loading}
              className='bg-white'
            />

            {/* <InputField<BusinessAddressFormValue>
              control={form.control}
              label={t('form.state.label')}
              placeholder={t('form.state.placeholder')}
              name='state'
              disabled={loading}
            /> */}
            <FormField
              control={form.control}
              name={'state'}
              render={({ field }) => (
                <FormItem className='w-full'>
                  <FormLabel className='text-sm'>
                    {t('form.state.label')}
                  </FormLabel>
                  <FormControl>
                    <SelectOption
                      className='h-10 truncate bg-white px-4 py-2'
                      showDropdownIcon={!selectedState}
                      canSearch
                      options={states?.map((cu) => ({
                        label: (
                          <div className='text-left'>
                            <p className='text-xs font-normal text-grey-500'>
                              {cu.name + ' ' + cu.isoCode}
                            </p>
                          </div>
                        ),
                        value: cu.name
                      }))}
                      onChange={(e) => {
                        field.onChange(e);
                        handleStateChange(e);
                      }}
                      value={field.value}
                      placeholder={t('form.state.placeholder')}
                      renderValue={() => {
                        if (!selectedState) return null;
                        return (
                          <p className='flex items-center justify-center gap-2 text-sm font-medium text-grey-700'>
                            <span className='text-sm'>
                              {selectedState?.isoCode}
                            </span>
                            {selectedState?.name}
                          </p>
                        );
                      }}
                    />
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />

            <InputField<BusinessAddressFormValue>
              control={form.control}
              label={t('form.postal_code.label')}
              placeholder={t('form.postal_code.placeholder')}
              name='postal_code'
              disabled={loading}
              className='bg-white'
            />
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
