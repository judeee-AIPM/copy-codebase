import { InputField } from '@/components/ui/input';

interface CustomerInfoFieldsProps {
  control: any;
}

export const CustomerInfoFields = ({ control }: CustomerInfoFieldsProps) => {
  return (
    <div className='w-full space-y-4 sm:space-y-6'>
      <div className='flex w-full flex-col items-start gap-3 sm:flex-row sm:gap-6'>
        <InputField
          control={control}
          label='First name'
          name='first_name'
          placeholder='First name'
          disabled={true}
        />
        <InputField
          control={control}
          label='Last name'
          name='last_name'
          placeholder='Last name'
          disabled={true}
        />
      </div>
      <InputField
        control={control}
        label='Email address'
        name='email_address'
        placeholder='example@email.com'
        disabled={true}
      />
    </div>
  );
};
