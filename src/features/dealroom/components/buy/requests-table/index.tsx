'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import useSWR from 'swr';

import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import { getBuyRequestsByBusiness } from '@/features/dealroom/api';
import { RequestsTableType } from '@/features/dealroom/types';
import { useTranslations } from '@/i18n';
import { useBusiness } from '@/store';

import { DealroomRequestsTableColumnsDef } from './columns';
import DealroomRequestsEmpty from './empty';

export const DealroomRequestsTable = () => {
  const t = useTranslations('buy_dealroom.requests_table');
  const business = useBusiness((state) => state.business);

  const { data, error, isLoading } = useSWR(
    business?.id ? `/request-for-quotes/business/${business.id}` : null,
    () => getBuyRequestsByBusiness(business.id)
  );

  const requests = data?.data || [];
  const columns = useMemo(() => DealroomRequestsTableColumnsDef(t), [t]);

  const pageSize = 20;
  const [page, setPage] = useState(1);

  const total = requests.length;
  const totalPages = Math.ceil(total / pageSize);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return requests.slice(start, start + pageSize);
  }, [page, requests]);

  const nextPage = () => {
    if (page < totalPages) setPage(page + 1);
  };

  const prevPage = () => {
    if (page > 1) setPage(page - 1);
  };

  return (
    <div>
      <div className='rounded-xl border border-divider-secondary bg-white p-2 shadow-sm'>
        <DataTable<RequestsTableType, unknown>
          emptyComponent={<DealroomRequestsEmpty />}
          errorComponent={
            <p className='py-6 text-center text-sm text-red-500'>
              Failed to load requests
            </p>
          }
          hasError={!!error}
          isLoading={isLoading}
          data={paginatedData}
          columns={columns}
          headerClassName='bg-surface-secondary'
        />
      </div>
      <div className='mt-6 flex items-center justify-between px-2'>
        <div className='mb-2 flex w-full items-center justify-between max-xsm:flex-col'>
          <div className='flex items-center gap-1'>
            <p className='text-xs text-grey-700'>Viewing</p>
            <p className='text-xs font-[500] text-grey-800'>
              {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, total)}
            </p>
            <p className='text-xs text-grey-700'>of</p>
            <p className='text-xs font-[500] text-grey-800'>{total}</p>
            <p className='text-xs text-grey-700'>results</p>
          </div>
          <div className='flex gap-1'>
            <Button
              variant='outline'
              onClick={prevPage}
              disabled={page === 1}
              className='mx-2 flex items-center gap-1 rounded-md border border-divider-secondary bg-white py-2 text-xs disabled:opacity-40 md:px-4'
            >
              <ArrowLeft size={10} className='text-grey-700' />
              <span className='text-xs text-grey-700'>Previous</span>
            </Button>
            <Button
              variant='outline'
              onClick={nextPage}
              disabled={page === totalPages}
              className='mx-2 flex items-center gap-1 rounded-md border border-divider-secondary bg-white py-2 text-xs disabled:opacity-40 md:px-4'
            >
              <span className='text-xs text-grey-700'>Next</span>
              <ArrowRight size={10} className='text-grey-700' />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
