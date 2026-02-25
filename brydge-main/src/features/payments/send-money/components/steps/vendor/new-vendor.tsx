import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';

import { NewVendorFormValue } from '../../../../schemas';

export default function NewVendor({
  form,
  paymentType
}: {
  form: any;
  paymentType: 'local' | 'cross-border';
}) {
  const t = useTranslations('payments.send-money.steps.vendor.form.new_vendor');
  return (
    <>
      <VendorPersonalInformation t={t} form={form} />
      {paymentType === 'cross-border' ? (
        <VendorAddress t={t} form={form} />
      ) : null}
    </>
  );
}

type VendorInformationProps = {
  t: TFunction<'payments.send-money.steps.vendor.form.new_vendor'>;
  form: any;
};

function VendorPersonalInformation({ t, form }: VendorInformationProps) {
  return (
    <div className='space-y-6'>
      <InputField<NewVendorFormValue>
        control={form.control}
        label={t('form.name.label')}
        name='vendor.first_name'
        placeholder={t('form.name.placeholder')}
        disabled={false}
        className='bg-white'
      />

      <InputField<NewVendorFormValue>
        control={form.control}
        label={t('form.email.label')}
        name='vendor.email'
        placeholder={t('form.email.placeholder')}
        disabled={false}
        className='bg-white'
      />

      {/* <FormField<NewVendorFormValue>
        control={form.control}
        name={'vendor.phoneNumber'}
        render={({ field }) => (
          <FormItem>
            <FormLabel className='text-sm font-semibold'>
              {t('form.phone.label')}
            </FormLabel>

            <FormControl>
              <PhoneInput
                value={field.value?.toString()}
                onBlur={field.onBlur}
                onChange={field.onChange}
                placeholder={t('form.phone.placeholder')}
                disabled={false}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      /> */}
    </div>
  );
}

function VendorAddress({ form, t }: VendorInformationProps) {
  return (
    <div className='mt-6'>
      <p className='border-b border-divider-primary pb-3 text-base font-medium'>
        {t('address')}
      </p>
      <div className='mt-4 space-y-4'>
        <FormField
          control={form.control}
          name='vendor.address.country'
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('form.address.country.label')}</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger className='bg-white'>
                    <SelectValue
                      placeholder={t('form.address.country.placeholder')}
                    />
                  </SelectTrigger>
                </FormControl>

                <SelectContent>
                  <SelectItem value='nigeria'>Nigeria</SelectItem>
                </SelectContent>
              </Select>

              <FormMessage />
            </FormItem>
          )}
        />

        <InputField<NewVendorFormValue>
          control={form.control}
          label={t('form.address.street.label')}
          name='vendor.address.street'
          placeholder={t('form.address.street.placeholder')}
          disabled={false}
          className='bg-white'
        />

        <InputField<NewVendorFormValue>
          control={form.control}
          label={t('form.address.house_no.label')}
          name='vendor.address.houseNumber'
          placeholder={t('form.address.house_no.placeholder')}
          disabled={false}
          className='bg-white'
        />

        <InputField<NewVendorFormValue>
          control={form.control}
          label={t('form.address.city.label')}
          name='vendor.address.city'
          placeholder={t('form.address.city.placeholder')}
          disabled={false}
          className='bg-white'
        />

        <InputField<NewVendorFormValue>
          control={form.control}
          label={t('form.address.state.label')}
          name='vendor.address.state'
          placeholder={t('form.address.state.placeholder')}
          disabled={false}
          className='bg-white'
        />

        <InputField<NewVendorFormValue>
          control={form.control}
          label={t('form.address.zip_code.label')}
          name='vendor.address.zipCode'
          placeholder={t('form.address.zip_code.placeholder')}
          disabled={false}
          className='bg-white'
        />
      </div>
    </div>
  );
}
