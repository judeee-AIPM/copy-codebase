'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { Country, State } from 'country-state-city';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import useSWR, { mutate } from 'swr';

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
// import { logger } from '@/lib/utils';
import { useBusiness } from '@/store';

import { editCustomer, getCustomer } from '../../api';
import {
  updateCustomerFormSchema,
  UpdateCustomerFormValue
} from '../../schemas';
import { Customer, EditAddress, EditCustomer } from '../../types';

export const EditCustomerForm = ({
  customer,
  onClose
}: {
  customer: Customer;
  onClose: VoidFunction;
}) => {
  const [shippingSameAsBilling, setShippingSameAsBilling] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();
  const ta = useTranslations('customers.add_customer');
  const t = useTranslations('customers.add_customer.form');
  const business = useBusiness((state) => state.business);

  const { data } = useSWR(
    customer.id ? `/customers/${customer.id}` : null,
    () => getCustomer(customer.id)
  );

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

  const addressObject = useMemo(() => {
    const initialAddressState = {
      id: '',
      address_line1: '',
      address_line2: '',
      country: '',
      state: '',
      postal_code: '',
      city: ''
    };
    return (data?.data?.addresses || []).reduce(
      (acc, address) => {
        if (address.address_type === 'billing') {
          if (!selectedCountry && address.country) {
            const c = countries.find((c) => c.name === address.country);
            setSelectedCountry(c);
            const s = State.getStatesOfCountry(c?.isoCode);
            setStates(s);
            setSelectedState(s.find((st) => st.name === address.state));
          }
          acc.billing_address = { ...address };
        } else if (address.address_type === 'shipping') {
          if (!selectedShippingCountry && address.country) {
            const c = countries.find((c) => c.name === address.country);
            setSelectedShippingCountry(c);
            const s = State.getStatesOfCountry(c?.isoCode);
            setShippingStates(s);
            setSelectedShippingState(s.find((st) => st.name === address.state));
          }
          acc.shipping_address = { ...address };
        }
        return acc;
      },
      {
        billing_address: initialAddressState,
        shipping_address: initialAddressState
      }
    );
  }, [data?.data?.addresses]);

  const form = useForm<UpdateCustomerFormValue>({
    resolver: zodResolver(updateCustomerFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      id: data?.data?.id ?? '',
      name: data?.data?.name ?? '',
      email: data?.data?.email ?? '',
      mobile_number: data?.data?.mobile_number ?? '',
      billing_address: addressObject.billing_address,
      shipping_address: addressObject.shipping_address
    }
  });

  useEffect(() => {
    if (data?.data) {
      form.reset({
        id: data.data.id ?? '',
        name: data.data.name ?? '',
        email: data.data.email ?? '',
        mobile_number: data.data.mobile_number ?? '',
        billing_address: addressObject.billing_address,
        shipping_address: addressObject.shipping_address
      });
    }
  }, [data?.data, form, addressObject]);

  const billingAddress = form.watch('billing_address');

  const shippingAddress = useMemo(() => {
    if (shippingSameAsBilling) {
      return billingAddress;
    } else return form.getValues().shipping_address;
  }, [form, shippingSameAsBilling, billingAddress]);

  async function editCustomerSubmit(formData: UpdateCustomerFormValue) {
    try {
      setIsLoading(true);
      const transformedData: EditCustomer = {
        id: formData.id,
        name: formData.name,
        mobile_number: formData.mobile_number,
        addresses: [
          ...(formData.billing_address
            ? [formData.billing_address as EditAddress]
            : []),
          ...(formData.shipping_address
            ? [formData.shipping_address as EditAddress]
            : [])
        ]
      };

      const res = await editCustomer(transformedData);
      mutate(`/customers/business/${business.id}`);
      toast.success(res?.message);
      toast.success(ta('toast.edit_success'));
      router.push('/customers');
    } catch {
      // logger({ error });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    form.setValue('shipping_address', shippingAddress, {
      shouldValidate: true,
      shouldDirty: true
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shippingAddress]);

  return (
    <div className='mx-auto w-full sm:w-2/3 sm:py-12 md:w-1/2 xl:w-1/3'>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(editCustomerSubmit)}
          className='w-full space-y-6 pb-10 max-sm:p-4'
        >
          <h1 className='text-lg font-semibold text-grey-800 md:text-2xl'>
            {t('fields.customer_details')}
          </h1>
          <div className='space-y-6'>
            <InputField<UpdateCustomerFormValue>
              control={form.control}
              label={t('fields.customer_name.label')}
              placeholder={t('fields.customer_name.placeholder')}
              name={'name'}
              className='bg-white'
              disabled={false}
            />
            <InputField<UpdateCustomerFormValue>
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
                        value={field?.value?.toLowerCase()}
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
                          <SelectItem value='ghana'>Ghana</SelectItem>
                          <SelectItem value='nigeria'>Nigeria</SelectItem>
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
                  <InputField<UpdateCustomerFormValue>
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
                    <InputField<UpdateCustomerFormValue>
                      control={form.control}
                      label={''}
                      placeholder={t(
                        'fields.billing_address.address_line2.placeholder'
                      )}
                      name={'billing_address.address_line2'}
                      className='bg-white'
                      disabled={false}
                    />
                    <InputField<UpdateCustomerFormValue>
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
                            value={field?.value?.toLowerCase()}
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
                    <InputField<UpdateCustomerFormValue>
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
                    //         value={field?.value?.toLowerCase()}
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
                    <InputField<UpdateCustomerFormValue>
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
                      <InputField<UpdateCustomerFormValue>
                        control={form.control}
                        label={''}
                        placeholder={t(
                          'fields.billing_address.address_line2.placeholder'
                        )}
                        name={'shipping_address.address_line2'}
                        className='bg-white'
                        disabled={false}
                      />
                      <InputField<UpdateCustomerFormValue>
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
                              value={field.value.toLowerCase()}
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
                      <InputField<UpdateCustomerFormValue>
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
            <Button onClick={onClose} variant='outline' className='w-full'>
              {t('button.back')}
            </Button>
            <Button
              type='submit'
              loading={isLoading}
              className='w-full'
              disabled={!form.formState.isValid}
            >
              {t('button.save_customer')}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};
