'use client';
import { useParams } from 'next/navigation';
import { useMemo } from 'react';
import useSWR from 'swr';

import { DataTable } from '@/components/data-table';
import { getRfqResponses } from '@/features/dealroom/api';
import { RequestResponse } from '@/features/dealroom/types';
import { useTranslations } from '@/i18n';

import { RequestResponsesTableColumnsDef } from './columns';

export const RequestResponsesTable = () => {
  const t = useTranslations('buy_dealroom.request_details.responses_table');
  const { requestId } = useParams();

  const { data, isLoading, error, mutate } = useSWR(
    requestId ? `/request-for-quotes/response/${requestId}` : null,
    () => getRfqResponses(requestId as string)
  );

  const responses = data?.data || [];

  const columns = useMemo(
    () =>
      RequestResponsesTableColumnsDef(t, requestId! as string, () => mutate()),
    [t, requestId, mutate]
  );

  return (
    <div className='md:space-y-3'>
      <div className='flex w-full items-center gap-4 border-b border-divider-primary max-md:hidden'>
        <p className='w-fit cursor-pointer border-b-2 border-brand-primary px-2 pb-2 pt-1 text-sm font-medium'>
          <span>Quote Responses</span>
          <span className='ml-2 text-grey-500'>({responses.length})</span>
        </p>
        <p className='flex w-fit cursor-pointer items-center gap-2 px-2 pb-2 pt-1 text-sm font-medium'>
          <svg
            width='16'
            height='16'
            viewBox='0 0 16 16'
            fill='none'
            xmlns='http://www.w3.org/2000/svg'
          >
            <path
              d='M6.06554 3.63265C6.46421 2.46598 8.07621 2.43065 8.54888 3.52665L8.58888 3.63332L9.12688 5.20665C9.25017 5.56747 9.44941 5.89766 9.71116 6.17493C9.97291 6.45221 10.2911 6.67013 10.6442 6.81398L10.7889 6.86798L12.3622 7.40532C13.5289 7.80398 13.5642 9.41598 12.4689 9.88865L12.3622 9.92865L10.7889 10.4667C10.4279 10.5899 10.0976 10.7891 9.82022 11.0508C9.54283 11.3126 9.32481 11.6308 9.18088 11.984L9.12688 12.128L8.58954 13.702C8.19088 14.8687 6.57888 14.904 6.10688 13.8087L6.06554 13.702L5.52821 12.1287C5.405 11.7677 5.20579 11.4374 4.94404 11.16C4.68228 10.8826 4.36407 10.6646 4.01088 10.5207L3.86688 10.4667L2.29354 9.92932C1.12621 9.53065 1.09088 7.91865 2.18688 7.44665L2.29354 7.40532L3.86688 6.86798C4.2277 6.74469 4.55788 6.54545 4.83516 6.2837C5.11243 6.02195 5.33035 5.70378 5.47421 5.35065L5.52821 5.20665L6.06554 3.63265ZM12.6609 1.33398C12.7856 1.33398 12.9078 1.36897 13.0136 1.43497C13.1195 1.50096 13.2047 1.59532 13.2595 1.70732L13.2915 1.78532L13.5249 2.46932L14.2095 2.70265C14.3345 2.74511 14.4441 2.82373 14.5244 2.92853C14.6046 3.03333 14.652 3.1596 14.6604 3.29133C14.6688 3.42307 14.6379 3.55434 14.5717 3.66851C14.5054 3.78268 14.4068 3.87461 14.2882 3.93265L14.2095 3.96465L13.5255 4.19798L13.2922 4.88265C13.2497 5.0076 13.171 5.11712 13.0662 5.19731C12.9613 5.27751 12.835 5.32478 12.7033 5.33313C12.5716 5.34149 12.4403 5.31055 12.3262 5.24424C12.2121 5.17793 12.1202 5.07923 12.0622 4.96065L12.0302 4.88265L11.7969 4.19865L11.1122 3.96532C10.9872 3.92285 10.8777 3.84424 10.7974 3.73944C10.7171 3.63464 10.6698 3.50837 10.6614 3.37664C10.6529 3.2449 10.6838 3.11363 10.7501 2.99946C10.8163 2.88529 10.915 2.79336 11.0335 2.73532L11.1122 2.70332L11.7962 2.46998L12.0295 1.78532C12.0745 1.6536 12.1595 1.53926 12.2728 1.45832C12.386 1.37738 12.5217 1.3339 12.6609 1.33398Z'
              fill='#D1D5DB'
            />
          </svg>
          <span>Analyze cost</span>
          <span className='rounded-[15px] border-[0.5px] bg-[#FFFBEB] px-2 py-0.5 text-[#F59E0B]'>
            Coming Soon
          </span>
        </p>
      </div>
      <div className='rounded-xl border border-[#F5F5F5] bg-white p-2 shadow-sm'>
        <DataTable<RequestResponse, unknown>
          hasError={!!error}
          isLoading={isLoading}
          data={responses}
          columns={columns}
        />
      </div>
    </div>
  );
};
