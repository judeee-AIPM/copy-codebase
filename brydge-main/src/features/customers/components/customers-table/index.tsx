'use client';

import { Ellipsis, UserRound } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import useSWR from 'swr';

import SvgIconDelete from '@/assets/icons/bin.svg';
import SvgIcon from '@/assets/icons/invoice.svg';
import PenLine from '@/assets/icons/pen.svg';
import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { paths } from '@/config/paths';
import { Customer } from '@/features/customers/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from '@/i18n';
import { useBusiness } from '@/store';

import { getCustomers } from '../../api';
import { EditCustomer } from '../edit-customer';
import { DeleteCustomerConfirmationModal } from '../modals/delete-customer';

import { CustomersTableColumnsDef } from './columns';
import { ErrorTable } from './error';
export const CustomersTable = ({ searchInput }: { searchInput?: string }) => {
  const business = useBusiness((state) => state.business);
  const isMobile = useIsMobile();
  const router = useRouter();

  const { data: customers } = useSWR(
    business?.id ? `/customers/business/${business.id}` : null,
    () => getCustomers(business.id)
  );

  const t = useTranslations('customers.table');
  const td = useTranslations('customers.customer_details');
  const columns = useMemo(() => CustomersTableColumnsDef(t), [t]);

  const list = (customers?.data ?? []) as Customer[];
  const filtered = searchInput
    ? list.filter(
        (c) =>
          c.name?.toLowerCase().includes(searchInput.toLowerCase()) ||
          c.email?.toLowerCase().includes(searchInput.toLowerCase())
      )
    : list;

  if (isMobile) {
    return (
      <div className='space-y-3 bg-white'>
        {filtered.map((c) => {
          return (
            <div
              key={c.id}
              onClick={() => router.push(`/customers/${c.id}`)}
              className='rounded-xl border border-divider-secondary bg-surface-primary p-4 shadow-sm'
            >
              <div className='flex items-center gap-3'>
                <div className='min-w-0 flex-1'>
                  <div className='mb-3 flex w-full items-center justify-between'>
                    <div className='flex items-center gap-2'>
                      <UserRound size={12} />
                      <p className='text-grey-900 truncate text-sm font-medium'>
                        {c.name}
                      </p>
                    </div>

                    <div onClick={(e) => e.stopPropagation()} className='ml-2'>
                      <Popover>
                        <PopoverTrigger>
                          <div className=''>
                            <Ellipsis size={12} />
                          </div>
                        </PopoverTrigger>
                        <PopoverContent
                          side='bottom'
                          align='end'
                          className='w-[160px] rounded-lg border border-divider-primary p-0 shadow-lg'
                        >
                          <EditCustomer
                            customer={c as any}
                            trigger={
                              <Button
                                variant='ghost'
                                title={td('actions.edit_information')}
                                className='w-full justify-start rounded-none border-b-[0.5px] border-b-divider-secondary'
                              >
                                <p className='flex items-center gap-2 text-xs font-medium text-grey-700'>
                                  <PenLine />
                                  {td('actions.edit_information')}
                                </p>
                              </Button>
                            }
                          />
                          <Button
                            onClick={() =>
                              router.push(
                                `${paths.dashboard.invoices.create()}?customer=${c.id}`
                              )
                            }
                            size={'sm'}
                            variant='ghost'
                            className='w-full justify-start rounded-none border-b-[0.5px] border-b-divider-secondary px-4'
                          >
                            <p className='flex items-center gap-2 text-xs font-medium text-grey-700'>
                              <SvgIcon />
                              {td('button.create_invoice')}
                            </p>
                          </Button>
                          <DeleteCustomerConfirmationModal
                            customerId={c.id}
                            trigger={
                              <Button
                                variant='ghost'
                                title={td('actions.delete_customer')}
                                className='w-full justify-start'
                              >
                                <p className='flex items-center gap-2 text-xs font-medium text-error-primary'>
                                  <SvgIconDelete />
                                  {td('actions.delete_customer')}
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
                      <p className='truncate'>{c.email}</p>
                    </div>
                    <div className='truncate text-right'>
                      <p className='text-[10px] uppercase text-grey-500'>
                        Phone number
                      </p>
                      <p className='truncate'>{c?.mobile_number || ''}</p>
                    </div>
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
        <DataTable<Customer, unknown>
          errorComponent={<ErrorTable />}
          hasError={false}
          isLoading={false}
          data={filtered}
          columns={columns}
        />
      </div>
    </div>
  );
};
