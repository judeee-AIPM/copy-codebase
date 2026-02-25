'use client';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import useSWR from 'swr';

import { RfqIcon } from '@/assets/svgs';
import { PageContainer } from '@/components/layout/dashboard';
import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getBuyRequest } from '@/features/dealroom/api';
import {
  RequestDetails,
  RequestDetailsBreadcrumb,
  RequestResponsesTable
} from '@/features/dealroom/components/buy';
import { RFQForm } from '@/features/dealroom/components/buy/new-request/rfq-form';
import { RFQ } from '@/features/dealroom/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { getRfqFetcher } from '@/lib/get-rfq-fetcher';

// import { getRfqFetcher } from './details/[responseId]/page';

export default function RequestDetailsPage() {
  const isMobile = useIsMobile();
  const { requestId } = useParams();
  const [openQuote, setOpenQuote] = useState(false);

  const { data, error } = useSWR(
    requestId ? `/request-for-quotes/${requestId}` : null,
    () => getBuyRequest(requestId as string)
  );

  const { data: rfq } = useSWR<RFQ>(
    requestId ? `/request-for-quotes/${requestId}` : null,
    getRfqFetcher
  );

  if (error || !data?.data) {
    return (
      <PageContainer className='space-y-4 md:space-y-6'>
        <div className='flex items-center justify-center py-10'>
          <p className='text-sm text-grey-500'>Request not found</p>
        </div>
      </PageContainer>
    );
  }

  const request = data.data;

  return (
    <PageContainer className='space-y-4 md:space-y-6'>
      <div className='md:space-y-1'>
        <div>
          <RequestDetailsBreadcrumb />
        </div>
        <h1 className='text-2xl font-semibold max-md:hidden'>
          Received Quotes
        </h1>
        <Button
          type='button'
          onClick={() => setOpenQuote(true)}
          className='flex items-center gap-2 border border-divider-primary bg-white px-3 py-[10px] hover:bg-white'
        >
          <span className='text-sm font-[500] text-grey-800'>View RFQ</span>
          <RfqIcon />
        </Button>
      </div>
      <div>
        {isMobile ? (
          <MobileLayout request={request} />
        ) : (
          <div className='gap-6'>
            {/* <RequestDetails request={request} /> */}
            <div className=''>
              <RequestResponsesTable />
            </div>
          </div>
        )}
      </div>
      <Modal
        variant='almostFull'
        title='Quote Details'
        open={openQuote}
        toggleModal={setOpenQuote}
        className='scrollbar-none'
      >
        <RFQForm rfq={rfq} />
      </Modal>
    </PageContainer>
  );
}

const TabsData = (i18n: TFunction<'buy_dealroom.request_details'>) => [
  {
    label: i18n('tabs.request_details'),
    value: 'details'
  },
  {
    label: i18n('tabs.responses'),
    value: 'responses'
  }
];

const MobileLayout = ({ request }: { request: any }) => {
  const t = useTranslations('buy_dealroom.request_details');
  return (
    <Tabs defaultValue='details' className='w-full'>
      <TabsList className='mb-4 w-full justify-start rounded-none border-b border-divider-secondary bg-transparent p-0'>
        {TabsData(t).map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value='details'>
        <RequestDetails request={request} />
      </TabsContent>

      <TabsContent value='responses'>
        <RequestResponsesTable />
      </TabsContent>
    </Tabs>
  );
};
