'use client';
import { PlusIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import EmptyInvoice from '@/assets/icons/dashboard/empty-invoice.svg';
import { paths } from '@/config/paths';

// import TaskDetailsModal from './modal';

export default function EmptyTable() {
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

  return (
    <div className='bg-grey-300 flex h-[500px] w-full flex-col items-center justify-center gap-6'>
      {/* <TaskDetailsModal/> */}
      <EmptyInvoice className='' />
      <h3 className='text-xl font-[600] text-grey-800'>No invoices</h3>
      <p className='text-sm font-[400] text-grey-600'>
        You don’t have any invoice. Click the button below to create your first
        invoice.
      </p>
      <button
        onClick={() => setInvoiceModalOpen(true)}
        className='relative flex items-center gap-2 rounded-sm bg-white p-3'
      >
        <PlusIcon />
        <span>Create invoice</span>
        {invoiceModalOpen && (
          <div className='absolute left-[-5rem] top-[100%] z-50'>
            <div className='flex flex-col gap-1 rounded-xl bg-white shadow-lg'>
              <Link
                href={paths.dashboard.invoices.create()}
                className='flex w-full gap-4 text-nowrap py-2 pl-4 pr-8'
              >
                Sales invoice
              </Link>
              <Link
                href={paths.dashboard.invoices.create()}
                className='flex w-full gap-4 text-nowrap py-2 pl-4 pr-8 text-grey-800'
              >
                Commercial invoice
              </Link>
            </div>
          </div>
        )}
      </button>
    </div>
  );
}
