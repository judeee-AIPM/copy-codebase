import { Checkbox } from '@/components/ui/checkbox';
import { InputField } from '@/components/ui/input';

interface PaymentMethodSelectorProps {
  selectedMethod: 'bank' | 'card' | null;
  onSelect: (method: 'bank' | 'card') => void;
  form: any;
  disabled?: boolean;
}

export const PaymentMethodSelector = ({
  selectedMethod,
  onSelect,
  form,
  disabled = false
}: PaymentMethodSelectorProps) => {
  return (
    <div className='space-y-4'>
      <h2 className='text-base font-semibold text-grey-800 sm:text-lg'>
        Select Payment Method
      </h2>

      <div className='flex flex-col gap-3 rounded-lg border-[0.5px] border-divider-primary p-3 sm:gap-4 sm:p-4'>
        <div className='flex items-center gap-3'>
          <Checkbox
            checked={selectedMethod === 'bank'}
            onCheckedChange={() => onSelect('bank')}
            disabled={disabled}
          />
          <label className='text-xs font-medium text-grey-700 sm:text-sm'>
            Bank Transfer
          </label>
        </div>
        {selectedMethod === 'bank' && (
          <div className='mt-2 space-y-3 sm:mt-4'>
            <InputField
              control={form.control}
              label='Account Name'
              name='account_name'
              placeholder='Enter account name'
              disabled={disabled}
            />
            <InputField
              control={form.control}
              label='Account Number'
              name='account_number'
              placeholder='Enter account number'
              disabled={disabled}
            />
            <InputField
              control={form.control}
              label='Bank Name'
              name='provider_name'
              placeholder='Enter bank name'
              disabled={disabled}
            />
            <InputField
              control={form.control}
              label='Bank Code / Sort Code'
              name='bank_code'
              placeholder='Enter bank code'
              disabled={disabled}
            />
          </div>
        )}
      </div>

      <div className='flex flex-col gap-3 rounded-lg border-[0.5px] border-divider-primary p-3 sm:gap-4 sm:p-4'>
        <div className='flex items-center gap-3'>
          <Checkbox
            checked={selectedMethod === 'card'}
            onCheckedChange={() => onSelect('card')}
            disabled={disabled}
          />
          <label className='text-xs font-medium text-grey-700 sm:text-sm'>
            Card
          </label>
        </div>
        {selectedMethod === 'card' && (
          <div className='mt-2 space-y-3 sm:mt-4'>
            <InputField
              control={form.control}
              label='Card Number'
              name='cardNumber'
              placeholder='1234 5678 9012 3456'
              disabled={disabled}
            />
            <div className='flex gap-3'>
              <InputField
                control={form.control}
                label='Expiry Date'
                name='cardExpiry'
                placeholder='MM/YY'
                disabled={disabled}
              />
              <InputField
                control={form.control}
                label='CVC'
                name='cardCVC'
                placeholder='123'
                disabled={disabled}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
