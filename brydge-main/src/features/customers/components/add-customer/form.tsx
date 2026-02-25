'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Country, State } from 'country-state-city';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { mutate } from 'swr';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { SelectOption } from '@/components/ui/select';
import { useTranslations } from '@/i18n';
import { logger } from '@/lib/utils';
import { useBusiness } from '@/store';

import { createCustomer } from '../../api';
import {
  createCustomerFormSchema,
  CreateCustomerFormValue
} from '../../schemas';

// import countries from '@/constants/countries';

export const AddCustomerForm = () => {
  const [shippingSameAsBilling, setShippingSameAsBilling] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const business = useBusiness((state) => state.business);
  const [, startTransition] = useTransition();

  const router = useRouter();
  // const ta = useTranslations('customers.add_customer');
  const t = useTranslations('customers.add_customer.form');

  const initalAddressState = {
    address_line1: '',
    address_line2: '',
    city: '',
    country: '',
    state: '',
    address_type: 'billing',
    postal_code: ''
  };

  const form = useForm<CreateCustomerFormValue>({
    resolver: zodResolver(createCustomerFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      email: '',
      business_id: business?.id,
      mobile_number: '',
      billing_address: initalAddressState,
      shipping_address: initalAddressState
    }
  });

  const billingAddress = form.watch('billing_address');

  const shippingAddress = useMemo(() => {
    if (shippingSameAsBilling) {
      return { ...billingAddress, address_type: 'shipping' };
    } else
      return { ...form.getValues().shipping_address, address_type: 'shipping' };
  }, [form, shippingSameAsBilling, billingAddress]);

  // async function addCustomer() {
  //   try {
  //     await sleep(3000);
  //   } catch (error) {
  //     logger({ error });
  //   } finally {
  //     toast.success(ta('toast.add_success'));
  //   }
  // }
  const countries = Country.getAllCountries();
  const [selectedCountry, setSelectedCountry] = useState<any | null>(null);
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState<any | null>(null);
  const [selectedShippingCountry, setSelectedShippingCountry] = useState<
    any | null
  >(null);
  const [shippingStates, setShippingStates] = useState([]);
  const [selectedShippingState, setSelectedShippingState] = useState<
    any | null
  >(null);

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

  const handleShippingCountryChange = (e) => {
    const country = countries.find((c) => c.name === e);
    setSelectedShippingCountry(country);
    setShippingStates(State.getStatesOfCountry(country.isoCode));
    setSelectedShippingState(null);
  };

  const handleShippingStateChange = (e) => {
    const state = shippingStates.find((s) => s.name === e);
    setSelectedShippingState(state);
  };

  useEffect(() => {
    form.setValue('shipping_address', shippingAddress, {
      shouldValidate: true,
      shouldDirty: true
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shippingAddress]);

  function addCustomer(data: CreateCustomerFormValue) {
    startTransition(async () => {
      try {
        setIsLoading(true);
        logger(data);
        const res = await createCustomer(data);
        mutate(`/customers/business/${business.id}`);
        toast.success(res.message);
        // router.push('/customers');
        router.back();
      } catch (error) {
        toast.error(error.message);
        setIsLoading(false);
      }
    });
  }

  return (
    <div className='mx-auto w-full sm:w-2/3 sm:py-12 md:w-1/2 xl:w-1/3'>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(addCustomer)}
          className='w-full space-y-6 pb-10 max-sm:p-4'
        >
          <h1 className='text-lg font-semibold text-grey-800 md:text-2xl'>
            {t('fields.customer_details')}
          </h1>
          <div className='space-y-6'>
            <InputField<CreateCustomerFormValue>
              control={form.control}
              label={t('fields.customer_name.label')}
              placeholder={t('fields.customer_name.placeholder')}
              name={'name'}
              className='bg-white'
              disabled={false}
            />
            <InputField<CreateCustomerFormValue>
              control={form.control}
              label={t('fields.customer_email.label')}
              placeholder={t('fields.customer_email.placeholder')}
              name={'email'}
              type='email'
              className='bg-white'
              disabled={false}
            />
            <FormField
              control={form.control}
              name={'mobile_number'}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-sm font-semibold'>
                    {t('fields.customer_phone.label')}
                  </FormLabel>

                  <FormControl>
                    <PhoneInput
                      {...field}
                      defaultCountry={'NG'}
                      placeholder={'+234'}
                      disabled={false}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='space-y-4'>
              <div className='border-b border-divider-primary pb-4'>
                <p className='font-semibold text-grey-800'>
                  {t('fields.billing_information')}
                </p>
              </div>
              <div className='space-y-6'>
                {/* <FormField
                  control={form.control}
                  name='billing_address.country'
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('fields.billing_address.title')}</FormLabel>
                      <Select
                        disabled={false}
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className='bg-white'>
                            <SelectValue
                              placeholder={t(
                                'fields.billing_address.country.placeholder'
                              )}
                            />
                          </SelectTrigger>
                        </FormControl>

                        <SelectContent>
                          {countries.map((country, index) => (
                            <SelectItem key={index} value={country.name}>
                              {country.icon + ' '}
                              {country.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      <FormMessage />
                    </FormItem>
                  )}
                /> */}
                <FormField
                  control={form.control}
                  name={'billing_address.country'}
                  render={({ field }) => (
                    <FormItem className='w-full'>
                      <FormLabel className='text-sm'>
                        {t('fields.billing_address.title')}
                      </FormLabel>
                      <FormControl>
                        <SelectOption
                          className='h-10 truncate px-4 py-2'
                          showDropdownIcon={!billingAddress.country}
                          canSearch
                          options={countries?.map((cu) => ({
                            label: (
                              <div className='flex items-center gap-2 text-left'>
                                <p className='text-base font-medium'>
                                  {cu.flag}
                                </p>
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
                          placeholder={t(
                            'fields.billing_address.country.placeholder'
                          )}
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
                <div className='space-y-2'>
                  <InputField<CreateCustomerFormValue>
                    control={form.control}
                    label={''}
                    placeholder={t(
                      'fields.billing_address.address_line1.placeholder'
                    )}
                    name={'billing_address.address_line1'}
                    className='bg-white'
                    disabled={false}
                  />
                  <div className='flex items-center justify-between gap-2'>
                    <InputField<CreateCustomerFormValue>
                      control={form.control}
                      label={''}
                      placeholder={t(
                        'fields.billing_address.address_line1.placeholder'
                      )}
                      name={'billing_address.address_line2'}
                      className='bg-white'
                      disabled={false}
                    />
                    <InputField<CreateCustomerFormValue>
                      control={form.control}
                      label={''}
                      placeholder={t('fields.billing_address.city.placeholder')}
                      name={'billing_address.city'}
                      className='bg-white'
                      disabled={false}
                    />
                  </div>
                  <div className='flex items-center justify-between gap-2'>
                    {/* <FormField
                      control={form.control}
                      name='billing_address.state'
                      render={({ field }) => (
                        <FormItem className='w-full'>
                          <Select
                            disabled={false}
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger className='w-full bg-white'>
                                <SelectValue
                                  placeholder={t(
                                    'fields.billing_address.state.placeholder'
                                  )}
                                />
                              </SelectTrigger>
                            </FormControl>

                            <SelectContent>
                              <SelectItem value='enugu'>Enugu</SelectItem>
                              <SelectItem value='lagos'>Lagos</SelectItem>
                            </SelectContent>
                          </Select>

                          <FormMessage />
                        </FormItem>
                      )}
                    /> */}
                    <FormField
                      control={form.control}
                      name={'billing_address.state'}
                      render={({ field }) => (
                        <FormItem className='w-full'>
                          {/* <FormLabel className='text-sm'>
                        {t('fields.billing_address.title')}
                      </FormLabel> */}
                          <FormControl>
                            <SelectOption
                              className='h-10 truncate px-4 py-2'
                              showDropdownIcon={!billingAddress.state}
                              canSearch
                              options={states?.map((cu) => ({
                                label: (
                                  <div className='text-left'>
                                    {/* <p className='text-base font-medium'>
                                      {cu.flag}
                                    </p> */}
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
                              placeholder={t(
                                'fields.billing_address.state.placeholder'
                              )}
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
                    <InputField<CreateCustomerFormValue>
                      control={form.control}
                      placeholder={t(
                        'fields.billing_address.postal_code.placeholder'
                      )}
                      label={''}
                      name={'billing_address.postal_code'}
                      type='number'
                      className='bg-white'
                      disabled={false}
                    />
                  </div>
                </div>

                <div className='space-y-4'>
                  <p className='text-sm font-medium'>
                    {t('fields.shipping_address.title')}
                  </p>
                  <div className='flex items-center gap-2'>
                    <Checkbox
                      checked={shippingSameAsBilling}
                      onCheckedChange={(c) => {
                        setShippingSameAsBilling(c.valueOf() as boolean);
                        setSelectedShippingCountry(selectedCountry);
                        setSelectedShippingState(selectedState);
                      }}
                    />
                    <p className='text-sm font-medium text-grey-700'>
                      {t('fields.shipping_address.same_as_billing')}
                    </p>
                  </div>
                  {!shippingSameAsBilling ? (
                    // <FormField
                    //   control={form.control}
                    //   name='shipping_address.country'
                    //   render={({ field }) => (
                    //     <FormItem>
                    //       <Select
                    //         disabled={false}
                    //         onValueChange={field.onChange}
                    //         value={field.value}
                    //       >
                    //         <FormControl>
                    //           <SelectTrigger className='bg-white'>
                    //             <SelectValue
                    //               placeholder={t(
                    //                 'fields.billing_address.country.placeholder'
                    //               )}
                    //             />
                    //           </SelectTrigger>
                    //         </FormControl>

                    //         <SelectContent>
                    //           <SelectItem value='ghana'>Ghana</SelectItem>
                    //           <SelectItem value='nigeria'>Nigeria</SelectItem>
                    //         </SelectContent>
                    //       </Select>

                    //       <FormMessage />
                    //     </FormItem>
                    //   )}
                    // />
                    <FormField
                      control={form.control}
                      name={'shipping_address.country'}
                      render={({ field }) => (
                        <FormItem className='w-full'>
                          {/* <FormLabel className='text-sm'>
                            {t('fields.billing_address.title')}
                          </FormLabel> */}
                          <FormControl>
                            <SelectOption
                              className='h-10 truncate px-4 py-2'
                              showDropdownIcon={!shippingAddress.country}
                              canSearch
                              options={countries?.map((cu) => ({
                                label: (
                                  <div className='flex items-center gap-2 text-left'>
                                    <p className='text-base font-medium'>
                                      {cu.flag}
                                    </p>
                                    <p className='text-xs font-normal text-grey-500'>
                                      {cu.name + ' ' + cu.isoCode}
                                    </p>
                                  </div>
                                ),
                                value: cu.name
                              }))}
                              onChange={(e) => {
                                field.onChange(e);
                                handleShippingCountryChange(e);
                              }}
                              value={field.value}
                              placeholder={t(
                                'fields.billing_address.country.placeholder'
                              )}
                              renderValue={() => {
                                if (!selectedShippingCountry) return null;
                                return (
                                  <p className='flex items-center justify-center gap-2 text-sm font-medium text-grey-700'>
                                    <span className='text-lg'>
                                      {selectedShippingCountry?.flag}
                                    </span>
                                    {selectedShippingCountry?.name +
                                      ' ' +
                                      selectedShippingCountry?.isoCode}
                                  </p>
                                );
                              }}
                            />
                          </FormControl>

                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ) : null}
                </div>

                {form.getValues().shipping_address?.country &&
                !shippingSameAsBilling ? (
                  <div className='space-y-2'>
                    <InputField<CreateCustomerFormValue>
                      control={form.control}
                      label={''}
                      placeholder={t(
                        'fields.billing_address.address_line1.placeholder'
                      )}
                      name={'shipping_address.address_line1'}
                      className='bg-white'
                      disabled={false}
                    />
                    <div className='flex items-center justify-between gap-2'>
                      <InputField<CreateCustomerFormValue>
                        control={form.control}
                        label={''}
                        placeholder={t(
                          'fields.billing_address.address_line2.placeholder'
                        )}
                        name={'shipping_address.address_line2'}
                        className='bg-white'
                        disabled={false}
                      />
                      <InputField<CreateCustomerFormValue>
                        control={form.control}
                        label={''}
                        placeholder={t(
                          'fields.billing_address.city.placeholder'
                        )}
                        name={'shipping_address.city'}
                        className='bg-white'
                        disabled={false}
                      />
                    </div>
                    <div className='flex items-center justify-between gap-2'>
                      {/* <FormField
                        control={form.control}
                        name='shipping_address.state'
                        render={({ field }) => (
                          <FormItem className='w-full'>
                            <Select
                              disabled={false}
                              onValueChange={field.onChange}
                              value={field.value}
                            >
                              <FormControl>
                                <SelectTrigger className='w-full bg-white'>
                                  <SelectValue
                                    placeholder={t(
                                      'fields.billing_address.state.placeholder'
                                    )}
                                  />
                                </SelectTrigger>
                              </FormControl>

                              <SelectContent>
                                <SelectItem value='enugu'>Enugu</SelectItem>
                                <SelectItem value='lagos'>Lagos</SelectItem>
                              </SelectContent>
                            </Select>

                            <FormMessage />
                          </FormItem>
                        )}
                      /> */}
                      <FormField
                        control={form.control}
                        name={'shipping_address.state'}
                        render={({ field }) => (
                          <FormItem className='w-full'>
                            {/* <FormLabel className='text-sm'>
                        {t('fields.billing_address.title')}
                      </FormLabel> */}
                            <FormControl>
                              <SelectOption
                                className='h-10 truncate px-4 py-2'
                                showDropdownIcon={!shippingAddress.state}
                                canSearch
                                options={shippingStates?.map((cu) => ({
                                  label: (
                                    <div className='text-left'>
                                      {/* <p className='text-base font-medium'>
                                      {cu.flag}
                                    </p> */}
                                      <p className='text-xs font-normal text-grey-500'>
                                        {cu.name + ' ' + cu.isoCode}
                                      </p>
                                    </div>
                                  ),
                                  value: cu.name
                                }))}
                                onChange={(e) => {
                                  field.onChange(e);
                                  handleShippingStateChange(e);
                                }}
                                value={field.value}
                                placeholder={t(
                                  'fields.billing_address.state.placeholder'
                                )}
                                renderValue={() => {
                                  if (!selectedShippingState) return null;
                                  return (
                                    <p className='flex items-center justify-center gap-2 text-sm font-medium text-grey-700'>
                                      <span className='text-sm'>
                                        {selectedShippingState?.isoCode}
                                      </span>
                                      {selectedShippingState?.name}
                                    </p>
                                  );
                                }}
                              />
                            </FormControl>

                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <InputField<CreateCustomerFormValue>
                        control={form.control}
                        placeholder={t(
                          'fields.billing_address.postal_code.placeholder'
                        )}
                        label={''}
                        name={'shipping_address.postal_code'}
                        className='bg-white'
                        type='number'
                        disabled={false}
                      />
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>

          <div className='flex justify-between gap-3 max-md:flex-col-reverse md:items-center'>
            <Button
              onClick={() => {
                router.back();
              }}
              variant='outline'
              className='w-full'
            >
              {t('button.back')}
            </Button>
            <Button
              type='submit'
              loading={isLoading}
              className='w-full'
              disabled={!form.formState.isValid}
            >
              {t('button.add_customer')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};
