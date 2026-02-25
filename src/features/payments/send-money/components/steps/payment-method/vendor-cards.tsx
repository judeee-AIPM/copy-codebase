import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { TFunction } from '@/i18n/types';

import { maskAccountNumber } from '../../../../utils/payment-method';

export function NewVendorCard({
  vendorName,
  onPrevious,
  t
}: {
  vendorName: string;
  onPrevious: () => void;
  t: TFunction<'payments.send-money.steps.payment_method'>;
}) {
  return (
    <div>
      <p className='text-sm font-medium'>{t('vendor')}</p>
      <div className='mb-6 mt-1 flex items-center justify-between rounded-xl border border-divider-primary bg-white p-4'>
        <div className='flex items-center gap-3'>
          <Avatar
            alt={vendorName}
            className='h-10 w-10 border-none bg-brand-primary text-[10px] font-semibold text-white'
          />
          {/* <UserInitials
            initial={payoutFormData?.vendorInfo?.name?.slice(0, 1) ?? 'J'}
          /> */}

          <p className='text-sm font-semibold'>{vendorName}</p>
        </div>
        <Button variant='ghost' onClick={onPrevious} size='sm'>
          <p className='text-xs text-brand-primary'>{t('edit')}</p>
        </Button>
      </div>
    </div>
  );
}

type VendorCardBankInformation = {
  bankName: string;
  mobileMoneyCode?: string;
  accountNumber?: string;
  routingNumber?: string;
};

export function ExistingVendorCard({
  vendorName,
  bank,
  t
}: {
  t: TFunction<'payments.send-money.steps.payment_method'>;
  vendorName: string;
  bank: VendorCardBankInformation;
}) {
  return (
    <div>
      <p className='text-sm font-medium capitalize'>{t('vendor_details')}</p>
      <div className='relative mb-6 mt-1 flex items-center justify-between rounded-xl border border-divider-primary bg-white p-4'>
        <div className='flex items-center gap-3'>
          <Avatar
            alt={vendorName}
            className='h-10 w-10 border-none bg-brand-primary text-[10px] font-semibold text-white'
          />

          <div>
            <p className='text-sm font-semibold'>{vendorName}</p>
            {bank.bankName || bank.mobileMoneyCode || bank.accountNumber ? (
              <>
                {(bank.bankName || bank.mobileMoneyCode) && (
                  <p className='text-xs font-medium'>
                    {bank.bankName ?? bank.mobileMoneyCode}
                  </p>
                )}
                <p className='text-[10px]'>
                  {t('account')} {maskAccountNumber(bank.accountNumber ?? '')}
                </p>
              </>
            ) : bank.routingNumber ? (
              <div className='flex items-center gap-2'>
                <p className='text-xs text-grey-800'>
                  {t('account')} {maskAccountNumber(bank.accountNumber ?? '')}
                </p>
                <p>•</p>
                <p className='text-xs text-grey-800'>
                  {t('routing')} {maskAccountNumber(bank.routingNumber ?? '')}
                </p>
              </div>
            ) : (
              <p className='text-xs font-medium'>No bank details</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
