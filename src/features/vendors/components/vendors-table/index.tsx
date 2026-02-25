'use client';
import { Ellipsis } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo } from 'react';
import useSWR from 'swr';

import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { paths } from '@/config/paths';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from '@/i18n';
import { useBusiness } from '@/store';

import { getBusinessVendors } from '../../api';
import { Vendor } from '../../types';
import { EditVendor } from '../edit-vendor';
import { DeleteVendorConfirmationModal } from '../modals/delete-vendor';

import { VendorsTableColumnsDef } from './columns';
import EmptyVendors from './empty';
import { ErrorTable } from './error';

export const VendorsTable = ({ searchInput }: { searchInput?: string }) => {
  const t = useTranslations('vendors.table');
  const router = useRouter();
  const business = useBusiness((state) => state.business);
  const isMobile = useIsMobile();

  const { data: vendors } = useSWR(
    business?.id ? `/vendors/business/${business.id}` : null,
    () => getBusinessVendors(business.id)
  );

  const columns = useMemo(() => VendorsTableColumnsDef(t), [t]);
  const handleRowClick = useCallback(
    (c: Vendor) => router.push(`/vendors/${c.id}`),
    [router]
  );

  useEffect(() => {
    if (!vendors?.data?.length) return;
    const ids = vendors.data.slice(0, 20).map((v) => v.id);
    ids.forEach((id) => {
      try {
        router.prefetch(`/vendors/${id}`);
      } catch {}
    });
  }, [vendors?.data, router]);

  const list = (vendors?.data ?? []) as Vendor[];
  const filtered = searchInput
    ? list.filter(
        (v) =>
          v.name?.toLowerCase().includes(searchInput.toLowerCase()) ||
          v.email?.toLowerCase().includes(searchInput.toLowerCase())
      )
    : list;

  if (isMobile) {
    return (
      <div className='space-y-3 md:bg-white'>
        {filtered.map((v) => {
          const initial = v.first_name?.charAt(0)?.toUpperCase() || '?';
          return (
            <div
              key={v.id}
              onClick={() => handleRowClick(v)}
              className='rounded-xl border border-divider-secondary bg-surface-primary p-4 shadow-sm'
            >
              <div className='flex items-center gap-3'>
                <div className='min-w-0 flex-1'>
                  <div className='mb-3 flex w-full items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <span className='rounded-full bg-brand-bg p-1 text-[12px] font-semibold text-grey-800'>
                        {initial}
                      </span>
                      <p className='text-grey-900 truncate text-sm font-medium'>
                        {v.first_name} {v.last_name}
                      </p>
                    </div>

                    <div onClick={(e) => e.stopPropagation()} className='ml-2'>
                      <Popover>
                        <PopoverTrigger>
                          <div className=''>
                            <Ellipsis size={12} />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent className='w-[160px] rounded-lg border border-divider-primary p-0'>
                          <div className='p-3 pb-1'>
                            <p className='text-[10px] font-medium uppercase text-grey-500'>
                              Actions
                            </p>
                          </div>
                          <Button
                            onClick={() => handleRowClick(v)}
                            size={'sm'}
                            variant='ghost'
                            className='w-full justify-start px-4'
                          >
                            <p className='text-xs font-medium text-grey-700'>
                              View vendor
                            </p>
                          </Button>
                          <Button
                            onClick={() =>
                              router.push(
                                `${paths.dashboard.payments.sendMoney()}?vendor=${v.id}`
                              )
                            }
                            size={'sm'}
                            variant='ghost'
                            className='w-full justify-start px-4'
                          >
                            <p className='text-xs font-medium text-grey-700'>
                              Create payment
                            </p>
                          </Button>
                          <EditVendor
                            vendor={v as any}
                            trigger={
                              <Button
                                variant='ghost'
                                title={'Edit information'}
                                className='w-full justify-start'
                              >
                                <p className='text-xs font-medium text-grey-700'>
                                  Edit information
                                </p>
                              </Button>
                            }
                          />
                          <DeleteVendorConfirmationModal
                            vendorId={v.id}
                            trigger={
                              <Button
                                variant='ghost'
                                title={'Delete vendor'}
                                className='w-full justify-start'
                              >
                                <p className='text-xs font-medium text-error-primary'>
                                  Delete vendor
                                </p>
                              </Button>
                            }
                            onSuccess={() => router.refresh()}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>
                  <div className='mt-1 grid grid-cols-2 gap-2 text-xs text-grey-600'>
                    <div className='truncate'>
                      <p className='text-[10px] uppercase text-grey-500'>
                        Email
                      </p>
                      <p className='truncate'>{v.email}</p>
                    </div>
                    {/* <div className='truncate text-right'>
                      <p className='text-[10px] uppercase text-grey-500'>
                        Phone number
                      </p>
                      <p className='truncate'>{v?.phone_number || ''}</p>
                    </div> */}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div>
      <div className='rounded-xl border-[0.5px] border-divider-secondary bg-white p-2 shadow-sm'>
        <DataTable<Vendor, unknown>
          emptyComponent={<EmptyVendors />}
          errorComponent={<ErrorTable />}
          onRowClick={handleRowClick}
          hasError={false}
          isLoading={false}
          data={filtered}
          columns={columns}
        />
      </div>
    </div>
  );
};
