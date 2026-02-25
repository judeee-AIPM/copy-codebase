// import { format } from 'date-fns';

import { RequestsTableType } from '@/features/dealroom/types';
import { useTranslations } from '@/i18n';

type RequestDetailsProps = {
  request: RequestsTableType;
};

export const RequestDetails = ({ request }: RequestDetailsProps) => {
  const t = useTranslations('buy_dealroom.request_details');

  const items = [
    {
      label: t('details.quantity'),
      value: request?.quantity
    },
    {
      label: t('details.shipping_terms'),
      value: request?.shipping_terms
    },
    {
      label: t('details.payment_terms'),
      value: request?.payment_terms
    },
    // {
    //   label: t('details.expiry_date'),
    //   value: format(request.expiry_date, 'dd MMMM, yyyy')
    // },
    {
      label: t('details.keywords'),
      value: request?.keywords
    },
    {
      label: t('details.details'),
      value: request.description
    }
  ];

  return (
    <div>
      <div className='border-b pb-2 max-md:hidden'>
        <h2 className='text-base font-medium'>{t('title')}</h2>
      </div>
      <div className='space-y-4 md:mt-3'>
        {items.map((item, i) => (
          <div key={item.label} className='space-y-0.5'>
            <p className='text-sm text-grey-500'>{item.label}</p>
            {i === items.length - 2 ? (
              <div className='flex flex-wrap items-center gap-2 pt-1.5'>
                {(item.value as string[])?.map((c) => (
                  <p
                    key={c}
                    className='rounded-lg border bg-surface-secondary px-2 py-0.5 text-xs capitalize'
                  >
                    {c}
                  </p>
                ))}
              </div>
            ) : (
              <p className='text-sm font-medium text-grey-800'>{item.value}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
