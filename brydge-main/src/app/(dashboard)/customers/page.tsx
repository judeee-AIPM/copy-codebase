'use client';
import { Plus, Search, Filter } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

import { PageContainer } from '@/components/layout/dashboard';
import { Button } from '@/components/ui/button';
import { paths } from '@/config/paths';
import { CustomersTable } from '@/features/customers/components';
import PaymentVerificationPrompt from '@/features/payments/components/verification-prompt';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from '@/i18n';

const CustomersPage = () => {
  const t = useTranslations('customers');
  const isMobile = useIsMobile();
  const [searchInput, setSearchInput] = useState('');

  return (
    <PageContainer>
      <PaymentVerificationPrompt />
      <div className='flex h-fit items-center justify-between'>
        <h1 className='text-2xl font-semibold tracking-[-0.8px] sm:text-[28px]'>
          {t('title')}
        </h1>
        <Button asChild className='max-md:hidden'>
          <Link href={paths.dashboard.customers.add()}>
            <Plus />
            <p>{t('add_customer_btn')}</p>
          </Link>
        </Button>
      </div>

      {isMobile ? (
        <div className='mt-3 flex w-full flex-col gap-3 md:hidden'>
          <div className='flex w-full gap-2'>
            <Button asChild className=''>
              <Link href={paths.dashboard.customers.add()}>
                <Plus />
                <p>{t('add_customer_btn')}</p>
              </Link>
            </Button>
            {/* <Button variant='outline' className='flex-1'>
              Export
            </Button> */}
          </div>
          <div className='flex items-center gap-2'>
            <div className='flex w-full items-center gap-2 rounded-full bg-[#EEF0EE] p-3'>
              <Search width={20} height={20} />
              <input
                placeholder='Search'
                className='w-full bg-transparent text-sm outline-none placeholder:text-grey-500'
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
              />
            </div>
            <Button variant='outline' size='icon' className='h-10 w-10'>
              <Filter />
            </Button>
          </div>
        </div>
      ) : null}

      <div className='mt-6'>
        <CustomersTable searchInput={searchInput} />
      </div>
    </PageContainer>
  );
};

export default CustomersPage;
