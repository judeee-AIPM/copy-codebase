import { RequestResponse, RequestsTableType } from '@/features/dealroom/types';
import { useTranslations } from '@/i18n';
// import { formatCurrency } from '@/lib/utils';

type ResponseRequestDetailsProps = {
  response: RequestResponse;
  request: RequestsTableType;
};

export const ResponseRequestDetails = ({
  response,
  request
}: ResponseRequestDetailsProps) => {
  const t = useTranslations('buy_dealroom.response_details.request');

  const items = [
    {
      label: 'Quoted Price',
      value: response?.quoted_price
      // value: formatCurrency(response.quoted_price)
    },
    {
      label: t('details.quantity'),
      value: `${response?.quantity} ${response?.measurement}`
    },
    {
      label: 'Delivery Date',
      // value: format(new Date(response?.delivery_date), 'dd MMMM, yyyy')
      value: response?.delivery_date
    },
    {
      label: t('details.shipping_terms'),
      value: response?.shipping_terms
    },
    {
      label: t('details.payment_terms'),
      value: request?.payment_terms
    },
    {
      label: t('details.keywords'),
      value: request?.keywords
    },
    {
      label: t('details.details'),
      value: request?.description
    }
  ];

  return (
    <div className='rounded-lg bg-white'>
      <div className='border-b border-divider-primary px-5 py-4'>
        <h2 className='text-base font-medium'>{t('title')}</h2>
      </div>
      <div className='space-y-3 p-5'>
        <div className='grid grid-cols-1 gap-4'>
          {items.map((item, i) => (
            <div key={i}>
              <p className='text-[13px] text-grey-400'>{item.label}</p>
              {i === 5 ? (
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
