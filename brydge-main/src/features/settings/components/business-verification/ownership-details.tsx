'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import useSWR from 'swr';

import InfoIcon from '@/assets/icons/info.svg';
// import AddCustomerIcon from '@/assets/icons/overview/add-customer.svg';
import { DatePicker } from '@/components/date-picker';
// import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input, InputField } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
// import { Label } from '@/components/ui/label';
import { PhoneInput } from '@/components/ui/phone-input';
// import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectOption,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
// import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/components/ui/toast';
import { useFormatter, useTranslations } from '@/i18n';
// import { TFunction } from '@/i18n/types';
import { capitalize } from '@/lib/utils';
import { useUser } from '@/store';
import { StepProps } from '@/types';

import { getCountries } from '../../api';
import {
  OwnershipDetailsFormValue,
  ownershipDetailsFormSchema
} from '../../schemas';

import { NavigationButton } from './nav-button';
import { InitialDataType } from './stepper';
import { FileUploadField } from './upload-file';

// import { InviteDirector } from '../invite-director';

export const OwnershipDetailsForm = ({
  initialData,
  onNext,
  onPrevious
}: StepProps<InitialDataType>) => {
  const [, setIsExists] = useState<boolean>(null);
  const [loading, startTransition] = useTransition();
  const t = useTranslations('settings.business_verification.ownership_details');

  const defaultValues = {
    ...(initialData?.ownershipDetails ?? {})
  };

  async function handleSubmit(data: OwnershipDetailsFormValue) {
    startTransition(async () => {
      try {
        // logger({ data });
        onNext({ ownershipDetails: data });
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  // async function handlePrevious() {
  //   startTransition(async () => {
  //     try {
  //       onPrevious();
  //     } catch (error) {
  //       toast.error(error.message);
  //     }
  //   });
  // }

  return (
    <>
      <div className='w-full space-y-8'>
        <div className='space-y-1'>
          <h2 className='text-2xl font-semibold text-grey-800'>{t('title')}</h2>
          <p className='text-sm text-grey-600'>{t('description')}</p>
        </div>

        {/* {isExists !== null ? (
          // <DirectorContext value={directors}>
          <>
            {isExists ? (
              <DetailsExists
                loading={loading}
                defaultValues={defaultValues}
                onSubmit={handleSubmit}
                onCancel={() => setIsExists(null)}
              />
            ) : (
              <DoesNotExists
                onCancel={() => setIsExists(null)}
                onSubmit={handleSubmit}
                isLoading={loading}
                isDisabled={false}
              />
            )}
          </>
        ) : (
          // </DirectorContext>
          <Checker onCancel={handlePrevious} onSubmit={(d) => setIsExists(d)} />
        )} */}
        <DetailsExists
          loading={loading}
          defaultValues={defaultValues}
          onSubmit={handleSubmit}
          onCancel={(data: OwnershipDetailsFormValue) => {
            setIsExists(null);
            onPrevious({ ownershipDetails: data });
          }}
        />
      </div>
    </>
  );
};

// const Checker = ({
//   onSubmit,
//   onCancel
// }: {
//   onSubmit: (value: boolean) => void;
//   onCancel: () => void;
// }) => {
//   const [value, setValue] = useState<string>('');
//   const t = useTranslations('settings.business_verification.ownership_details');

//   async function handleSubmit() {
//     onSubmit(value === 'yes');
//   }

//   return (
//     <div className='space-y-6'>
//       <div className='space-y-4'>
//         <Label>{t('radio_option.label')}</Label>

//         <RadioGroup
//           onValueChange={setValue}
//           value={value}
//           className='flex gap-2'
//         >
//           {[
//             { label: t('radio_option.yes'), value: 'yes' },
//             { label: t('radio_option.no'), value: 'no' }
//           ].map((bus) => {
//             return (
//               <div key={bus.value}>
//                 <RadioGroupItem
//                   id={bus.value}
//                   className='sr-only'
//                   value={bus.value}
//                 />
//                 <Label
//                   htmlFor={bus.value}
//                   className={cn(
//                     'inline-block min-w-16 cursor-pointer rounded-md border border-divider-primary px-4 py-2.5 text-center font-medium shadow-none',
//                     value === bus.value
//                       ? 'border-brand-primary bg-brand-outline/10'
//                       : ''
//                   )}
//                 >
//                   {bus.label}
//                 </Label>
//               </div>
//             );
//           })}
//         </RadioGroup>
//       </div>

//       <div className='border-t pt-4'>
//         <NavigationButton
//           onCancel={onCancel}
//           onSubmit={handleSubmit}
//           cancelText={t('details_exist.form.button.cancel')}
//           submitText={t('details_exist.form.button.submit')}
//           loading={false}
//           disabled={!value}
//         />
//       </div>
//     </div>
//   );
// };

const DetailsExists = ({
  onCancel,
  loading,
  onSubmit,
  defaultValues
}: {
  onCancel?: (data: OwnershipDetailsFormValue) => void;
  loading: boolean;
  defaultValues: Partial<OwnershipDetailsFormValue>;
  onSubmit?: (data: any) => void;
}) => {
  const format = useFormatter();

  const t = useTranslations(
    'settings.business_verification.ownership_details.details_exist'
  );

  const form = useForm<OwnershipDetailsFormValue>({
    resolver: zodResolver(ownershipDetailsFormSchema(t)),
    // mode: 'onTouched',
    defaultValues: {
      ...defaultValues,
      back_of_id: null
    }
  });

  const { data: countries } = useSWR('/countries/get-countries', getCountries);

  const [useMe, setUseMe] = useState(false);
  const user = useUser((state) => state.user);
  const idType = form.watch('id_document');

  useEffect(() => {
    if (useMe) {
      form.setValue('country_iso', 'nga');
      form.setValue('first_name', user.first_name);
      form.setValue('last_name', user.last_name);
      form.setValue('email', user.email);
      form.setValue('phone_number', user.phone_number);
    }
  }, [useMe, user, form, countries]);

  return (
    <>
      <Form {...form}>
        <div className='w-full space-y-8'>
          <form
            id='ownershsip-details-exists-form'
            className='space-y-8'
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <div className='space-y-6'>
              <div className='flex items-center gap-2'>
                <Checkbox
                  id='use_personal_details'
                  checked={useMe}
                  onCheckedChange={(v) => {
                    setUseMe(v as boolean);
                    // setShippingSameAsBilling(c.valueOf() as boolean);
                    // setSelectedShippingCountry(selectedCountry);
                    // setSelectedShippingState(selectedState);
                  }}
                />
                <Label
                  className='cursor-pointer text-sm font-medium text-grey-700'
                  htmlFor='use_personal_details'
                >
                  {t('form.checkbox.label')}
                </Label>
              </div>
              <FormField
                control={form.control}
                // defaultValue='nga'
                disabled={useMe}
                name='country_iso'
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.country.label')}</FormLabel>
                    <Select
                      disabled={useMe}
                      onValueChange={field.onChange}
                      value={field.value}
                    >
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

              <InputField<OwnershipDetailsFormValue>
                name='first_name'
                disabled={useMe || loading}
                control={form.control}
                label={t('form.first_name.label')}
                placeholder={t('form.first_name.placeholder')}
                className='bg-white'
              />

              <InputField<OwnershipDetailsFormValue>
                name='last_name'
                control={form.control}
                label={t('form.last_name.label')}
                placeholder={t('form.last_name.placeholder')}
                description={t('form.last_name.hint')}
                disabled={loading || useMe}
                className='bg-white'
              />

              <FormField<OwnershipDetailsFormValue>
                name={'phone_number'}
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm font-medium'>
                      {t('form.mobile_number.label')}
                    </FormLabel>

                    <FormControl>
                      <PhoneInput
                        value={field.value?.toString()}
                        onBlur={field.onBlur}
                        onChange={field.onChange}
                        placeholder={t('form.mobile_number.label')}
                        disabled={useMe}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <InputField<OwnershipDetailsFormValue>
                name='email'
                control={form.control}
                label={t('form.email.label')}
                placeholder={t('form.email.placeholder')}
                disabled={loading || useMe}
                className='bg-white'
              />

              {/* <InputField<OwnershipDetailsFormValue>
                name='country_iso'
                control={form.control}
                label={t('form.country.label')}
                placeholder={t('form.country.placeholder')}
                disabled={loading}
                className='bg-white'
              /> */}

              <FormField<OwnershipDetailsFormValue>
                name={'dob'}
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className='text-sm font-medium'>
                      {t('form.dob.label')}
                    </FormLabel>

                    <FormControl>
                      <DatePicker
                        trigger={
                          <Input
                            className='text-left'
                            readOnly
                            value={format.dateTime(field.value)}
                          />
                        }
                        {...field}
                        onDayBlur={field.onBlur}
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={{ after: new Date() }}
                        mode='single'
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name='gender'
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.gender.label')}</FormLabel>
                    <SelectOption
                      {...field}
                      className='bg-white'
                      placeholder={t('form.gender.placeholder')}
                      options={[
                        { label: 'Female', value: 'female' },
                        { label: 'Male', value: 'male' },
                        { label: 'Prefer not to say', value: 'none' }
                      ]}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name='id_document'
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('form.id.label')}</FormLabel>
                    <SelectOption
                      {...field}
                      className='bg-white'
                      placeholder={t('form.id.placeholder')}
                      options={[
                        { label: 'Passport', value: 'passport' },
                        { label: 'NIN', value: 'nin' },
                        { label: "Driver's License", value: 'drivers-license' }
                      ]}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FileUploadField<OwnershipDetailsFormValue>
                name='front_of_id'
                control={form.control}
                label={t('form.id_front.label')}
                disabled={loading}
              />
              {idType === 'passport' ? null : (
                <FileUploadField<OwnershipDetailsFormValue>
                  name='back_of_id'
                  control={form.control}
                  label={t('form.id_back.label')}
                  disabled={loading}
                />
              )}

              <InputField<OwnershipDetailsFormValue>
                name='id_number'
                control={form.control}
                label={t('form.id_number.label')}
                placeholder={t('form.id_number.placeholder')}
                description={t('form.id_number.hint')}
                disabled={loading}
                className='bg-white'
              />

              <InputField<OwnershipDetailsFormValue>
                name='bvn'
                control={form.control}
                label={t('form.bvn.label')}
                placeholder={t('form.bvn.placeholder')}
                description={t('form.bvn.hint')}
                disabled={loading}
                className='bg-white'
              />

              <div className='flex items-center gap-4 rounded-lg border border-divider-primary bg-surface-secondary p-4'>
                <div className='flex h-6 w-6 items-center justify-center rounded-md bg-[#DEDEDE]'>
                  <InfoIcon className='text-[#636363]' />
                </div>
                <p className='flex-1 text-xs font-medium text-grey-700'>
                  {t('form.bvn.info')}
                </p>
              </div>
            </div>
          </form>

          {/* <DirectorInvite /> */}

          <NavigationButton
            onCancel={() => onCancel(form.getValues())}
            cancelText={t('form.button.cancel')}
            submitText={t('form.button.submit')}
            formId={'ownershsip-details-exists-form'}
            loading={loading}
            disabled={!form.formState.isValid}
          />
        </div>
      </Form>
    </>
  );
};

// const DoesNotExists = ({ onCancel, onSubmit, isDisabled, isLoading }) => {
//   const t = useTranslations(
//     'settings.business_verification.ownership_details.details_exist'
//   );

//   return (
//     <div className='space-y-8'>
//       <DirectorInvite />

//       <NavigationButton
//         onSubmit={onSubmit}
//         submitText={t('form.button.submit')}
//         onCancel={onCancel}
//         cancelText={t('form.button.cancel')}
//         loading={isLoading}
//         disabled={isDisabled}
//       />
//     </div>
//   );
// };

// const DirectorInvite = () => {
//   const t = useTranslations(
//     'settings.business_verification.ownership_details.invite_director'
//   );

//   const [directors, setDirectors] = useState([
//     {
//       id: '001',
//       firstName: 'John',
//       lastName: 'Doe',
//       email: 'john@email.com'
//     }
//   ]);

//   const [showForm, setShowForm] = useState(false);

//   function handleCancelInvite() {}

//   return (
//     <div className='space-y-8'>
//       <div className='space-y-1'>
//         <h3 className='font-semibold text-grey-800'>{t('title')}</h3>
//         <p className='text-xs text-grey-600'>
//           {!showForm ? t('prompt_invite') : t('description')}
//         </p>
//       </div>

//       <div className='space-y-2'>
//         {directors.map((dir) => (
//           <DirectorCard
//             isLoading={false}
//             key={dir.id}
//             {...dir}
//             t={t}
//             onCancel={handleCancelInvite}
//           />
//         ))}
//       </div>

//       {showForm ? (
//         <InviteDirector
//           onSave={(d) => {
//             setDirectors([
//               ...directors,
//               { id: `00${directors.length + 1}`, ...d }
//             ]);
//             setShowForm(false);
//           }}
//           submitBtn={
//             <Button className='w-full' variant='outline'>
//               {t('form.button.submit')}
//             </Button>
//           }
//         />
//       ) : (
//         <Button
//           onClick={() => setShowForm(!showForm)}
//           className='w-full'
//           variant='outline'
//         >
//           <AddCustomerIcon />
//           {directors.length > 0 ? t('form.button.more') : t('title')}
//         </Button>
//       )}
//     </div>
//   );
// };

// type DirectorCardProps =
//   | ({ isLoading: true } & Partial<BaseProps>)
//   | ({ isLoading: false } & Required<BaseProps>);

// type BaseProps = {
//   id: string;
//   firstName: string;
//   lastName: string;
//   email: string;
//   onCancel: () => void;
//   t: TFunction<'settings.business_verification.ownership_details.invite_director'>;
// };

// const DirectorCard = ({
//   onCancel,
//   isLoading,
//   t,
//   ...props
// }: DirectorCardProps) => {
//   const [loading, startTransition] = useTransition();

//   async function handleCancelInvite() {
//     startTransition(async () => {
//       try {
//         onCancel?.();
//       } catch (error) {
//         toast.error(error.message);
//       }
//     });
//   }

//   if (isLoading) {
//     return (
//       <div className='flex items-center justify-between rounded-lg border px-4 py-3.5'>
//         <div className='space-y-1'>
//           <Skeleton className='h-3 w-28' />
//           <Skeleton className='h-2 w-32' />
//         </div>
//         <Skeleton className='h-8 w-28' />
//       </div>
//     );
//   }

//   return (
//     <div className='flex items-center justify-between rounded-lg border border-divider-primary bg-white px-4 py-3.5'>
//       <div className='space-y-px'>
//         <h4 className='text-sm font-semibold'>
//           {[props.firstName, props.lastName].join(' ')}
//         </h4>
//         <p className='text-xs text-grey-600'>{props.email}</p>
//       </div>
//       <Button
//         loading={loading}
//         onClick={handleCancelInvite}
//         variant='ghost'
//         className='text-error-primary'
//       >
//         {t('button.cancel_invite')}
//       </Button>
//     </div>
//   );
// };
