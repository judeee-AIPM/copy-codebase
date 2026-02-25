'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { PlusCircleIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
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
import { SelectOption } from '@/components/ui/select';
// import vendors from '@/constants/data/vendors.json';
import { getBusinessVendors } from '@/features/vendors/api';
import { getBusinessWallets } from '@/features/wallets/api/wallets';
import { useTranslations } from '@/i18n';
import { useBusiness } from '@/store';
import { StepProps } from '@/types';

import { newVendorFormSchema, NewVendorFormValue } from '../../../../schemas';

// import { Currencies } from '@/types/currency';

// import NewVendor from './new-vendor';

// const PaymentTypes = [
//   {
//     label: 'Local payment',
//     value: 'local'
//   },
//   {
//     label: 'Cross-border payment',
//     value: 'cross-border'
//   }
// ];

export function SelectVendor({ onNext, onPrevious, initialData }: StepProps) {
  const router = useRouter();

  const showCreateNewVendor =
    initialData.vendorDetails?.vendor && !initialData.vendorDetails?.vendor?.id;

  const [createNewVendor, setCreateNewVendor] = useState(showCreateNewVendor);

  const business = useBusiness((state) => state.business);
  const { data: vendors } = useSWR(
    business?.id ? `/vendors/business/${business.id}` : null,
    () => getBusinessVendors(business.id)
  );
  const { data: wallets } = useSWR(
    business?.id ? `/wallets/business/${business.id}` : null,
    () => getBusinessWallets(business.id)
  );
  const [vendorOptions, setVendorOptions] = useState([]);

  useEffect(() => {
    if (vendors?.data) {
      setVendorOptions(
        vendors.data.map((v) => ({
          value: v.id,
          label:
            v.business_name && v.business_name?.trim() !== ''
              ? v.business_name
              : `${v.first_name} ${v.last_name}`
        }))
      );
    }
  }, [vendors]);

  const [, startTransition] = useTransition();

  const defaultValues: Partial<NewVendorFormValue> = {
    ...initialData?.vendorDetails
  };
  const t = useTranslations('payments.send-money.steps.vendor');

  const formRef = useRef<HTMLFormElement>(null);

  const form = useForm<NewVendorFormValue>({
    resolver: zodResolver(newVendorFormSchema(t)),
    mode: 'onBlur',
    defaultValues: {
      ...defaultValues
    }
  });

  const [vendor] = form.watch(['vendor']);
  const isVerified = business?.verification_status === 'approved';
  const hasWallets = (wallets?.data?.length || 0) > 0;
  const blockProceed = !isVerified || !hasWallets;

  async function handleNext(data: any) {
    startTransition(async () => {
      try {
        onNext({
          vendorDetails: createNewVendor
            ? data
            : { ...form.getValues(), vendor }
        });
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  async function handlePrevious() {
    startTransition(async () => {
      try {
        onPrevious();
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  // filter vendors list according to payment type
  // useEffect(() => {
  //   const filteredVendorsList = vendors?.data?.filter((v) =>
  //     paymentType === 'local'
  //       ? v.currency === Currencies.NGN
  //       : v.currency !== Currencies.NGN
  //   );
  //   // compare both arrays and check if they contain different items
  //   const isDifferentList =
  //     vendorOptions.length !== filteredVendorsList.length ||
  //     filteredVendorsList.some(
  //       (vendor, index) =>
  //         !vendorOptions[index] || vendor.id !== vendorOptions[index].value
  //     );

  //   if (isDifferentList) {
  //     setVendorOptions(
  //       filteredVendorsList.map((v) => ({ value: v.id, label: v.name }))
  //     );
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [paymentType]);

  return (
    <Form {...form}>
      <form
        ref={formRef}
        onSubmit={form.handleSubmit(handleNext)}
        className='w-full max-md:px-4 md:space-y-8'
      >
        <h1 className='text-2xl font-semibold tracking-tighter text-grey-800 max-md:hidden lg:text-[28px]'>
          {t('title')}
        </h1>
        {/* {createNewVendor ? (
          <NewVendor form={form} paymentType={form.getValues().paymentType} />
        ) : ( */}
        <div className='space-y-6'>
          {blockProceed && (
            <div className='w-full rounded-lg border border-divider-primary bg-white p-3'>
              <p className='text-sm font-medium text-grey-800'>
                You can&apos;t proceed yet.
              </p>
              <p className='text-xs text-grey-600'>
                No wallet, Please complete your registration to access payments.
              </p>
            </div>
          )}
          {/* <FormField
              control={form.control}
              name='paymentType'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('form.payment_type.label')}</FormLabel>
                  <SelectOption
                    placeholder={t('form.payment_type.placeholder')}
                    {...field}
                    options={PaymentTypes}
                  />

                  <FormMessage />
                  <FormDescription>
                    {t('form.payment_type.description')}
                  </FormDescription>
                </FormItem>
              )}
            /> */}

          <FormField
            control={form.control}
            name={'vendor'}
            render={({}) => (
              <FormItem className='w-full'>
                <FormLabel className='text-sm'>
                  {t('form.name.label')}
                </FormLabel>
                <FormControl>
                  <SelectOption
                    canSearch
                    options={vendorOptions}
                    onChange={(value) => {
                      const selectedVendor = vendors?.data?.find(
                        (item) => item?.id === value
                      );
                      if (selectedVendor) {
                        form.setValue('vendor', selectedVendor, {
                          shouldValidate: true,
                          shouldDirty: true
                        });
                      }
                    }}
                    value={
                      form.getValues().vendor?.business_name?.trim() ||
                      form.getValues().vendor?.first_name?.trim() ||
                      undefined
                    }
                    modal={false}
                    placeholder={t('form.name.placeholder')}
                    renderValue={(value) => {
                      const vendor = vendors?.data?.find((item) => {
                        const safeFirst = item?.first_name?.trim() || '';
                        const safeBusiness = item?.business_name?.trim() || '';
                        return safeFirst === value || safeBusiness === value;
                      });

                      const vendorName =
                        vendor?.business_name?.trim() ||
                        [vendor?.first_name, vendor?.last_name]
                          .filter(Boolean)
                          .join(' ') ||
                        'Unnamed Vendor';

                      return (
                        <div className='flex !w-full items-center justify-between gap-2'>
                          <p className='text-xs font-medium text-grey-800'>
                            {vendorName}
                          </p>
                          <p className='text-xs text-grey-400'>
                            {vendor?.email?.trim() || 'No email provided'}
                          </p>
                        </div>
                      );
                    }}
                    header={() => (
                      <Button
                        onClick={() => router.push(`/vendors/add?payment=true`)}
                        className='w-full justify-start'
                        variant='ghost'
                        size='sm'
                      >
                        <PlusCircleIcon />
                        {t('form.name.header')}
                      </Button>
                    )}
                  />
                </FormControl>

                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        {/* )} */}

        <div className='flex items-center justify-between gap-3 max-md:py-6 max-sm:flex-col-reverse'>
          <Button
            variant='outline'
            className='w-full'
            onClick={() =>
              createNewVendor ? setCreateNewVendor(false) : handlePrevious()
            }
          >
            {t('button.back')}
          </Button>
          <Button
            disabled={!form.formState.isValid || blockProceed}
            className='w-full'
            type='submit'
          >
            {t('button.next')}
          </Button>
        </div>
      </form>
    </Form>
  );
}
