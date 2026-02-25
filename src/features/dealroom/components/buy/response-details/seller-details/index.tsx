import { Button } from '@/components/ui/button';
import { SellerDetailsType } from '@/features/dealroom/api';
import { useTranslations } from '@/i18n';

type SellerDetailsProps = {
  seller: SellerDetailsType;
};

export const SellerDetails = ({ seller }: SellerDetailsProps) => {
  const t = useTranslations('buy_dealroom.response_details.seller_details');

  const sellerInfo = [
    {
      label: 'Supplier ID',
      value: seller?.name || 'N/A'
    },
    {
      label: 'Supplier location',
      value: seller?.country || 'N/A'
    },
    // {
    //   label: t('personal_info.mobile_no'),
    //   value: seller?.mobile_no
    // },
    // {
    //   label: t('personal_info.email'),
    //   value: seller?.email
    // },
    {
      label: 'Supplier sector',
      value: seller?.categories
    }
  ];

  return (
    <div className='rounded-lg bg-white'>
      <div className='flex items-center justify-between border-b border-divider-primary px-5 py-3'>
        <h2 className='text-base font-medium'>{t('title')}</h2>
        <Button size='sm' variant='outline'>
          Contact Supplier
        </Button>
      </div>
      <div className='space-y-3 p-5'>
        <div className='grid grid-cols-3 gap-2'>
          {sellerInfo.map((item, i) => (
            <div key={i}>
              <p className='text-[13px] text-grey-400'>{item.label}</p>
              {i === 4 ? (
                <div className='flex flex-wrap items-center gap-2 pt-1.5'>
                  {(item.value as string[])?.map((c) => (
                    <p
                      key={c}
                      className='rounded-md bg-surface-secondary px-2 py-0.5 text-xs capitalize'
                    >
                      {c}
                    </p>
                  ))}
                </div>
              ) : (
                <p className='text-sm font-medium text-grey-800'>
                  {item.value as string}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
