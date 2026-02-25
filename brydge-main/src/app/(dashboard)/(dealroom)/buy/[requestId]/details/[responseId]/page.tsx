'use client';
import { useParams } from 'next/navigation';
import { useState, useMemo } from 'react';
import useSWR from 'swr';

import { RfqIcon } from '@/assets/svgs';
import { PageContainer } from '@/components/layout/dashboard';
import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import {
  getResponseDetails,
  getSellerDetails,
  // getBuyRequest,
  getDealHistory
} from '@/features/dealroom/api';
// import { getRfq } from '@/features/dealroom/api/dealroom';
import {
  ResponseDetailsBreadcrumb,
  ResponseDocuments,
  SellerDetails
} from '@/features/dealroom/components/buy';
// import { RFQForm } from '@/features/dealroom/components/buy/request-details/rfq-quote';
import { RFQForm } from '@/features/dealroom/components/buy/new-request/rfq-form';
import { StatusBadge } from '@/features/dealroom/components/buy/requests-table/columns';
import { RaiseDisputeModal } from '@/features/dealroom/components/buy/response-details/modals/raise-dispute';
import DealTimeline from '@/features/dealroom/components/buy/response-details/timeline';
import DealWallet from '@/features/dealroom/components/buy/response-details/wallet';
import { RFQ } from '@/features/dealroom/types';
import { getRfqFetcher } from '@/lib/get-rfq-fetcher';
// import { useTranslations } from '@/i18n';
// export const getRfqFetcher = async (url: string): Promise<RFQ> => {
//   const id = url.split('/').pop() as string;
//   const res = await getRfq(id);
//   return res.data;
// };
export default function ResponseDetailsPage() {
  const [open, setOpen] = useState(false);
  const [openQuote, setOpenQuote] = useState(false);
  const { requestId, responseId } = useParams();
  // const t = useTranslations('buy_dealroom.response_details');
  const { data: rfq } = useSWR<RFQ>(
    requestId ? `/request-for-quotes/${requestId}` : null,
    getRfqFetcher
  );
  const { data: responseData } = useSWR(
    responseId ? `/request-for-quotes/response/single/${responseId}` : null,
    () => getResponseDetails(responseId as string)
  );

  const { data: sellerData } = useSWR(
    responseData?.data?.seller_id
      ? `/request-for-quotes/seller/${responseData.data.seller_id}`
      : null,
    () => getSellerDetails(responseData!.data.seller_id)
  );

  // const { data: requestData } = useSWR(
  //   requestId ? `/request-for-quotes/${requestId}` : null,
  //   () => getBuyRequest(requestId as string)
  // );

  const { data: dealHistory } = useSWR(
    responseId ? `/request-for-quotes/deal/${responseId}` : null,
    () => getDealHistory(responseId as string)
  );

  const statusMap = {
    accepted: 0,
    processing: 1,
    dispatched: 2,
    delivered: 3,
    completed: 4
  };

  const timelineStages = useMemo(() => {
    const stages = [
      {
        icon: 'shield',
        title: 'Deal initiated',
        description: 'The deal has been initiated',
        date: '----',
        status: 'accepted'
      },
      {
        icon: 'loader',
        title: 'Deal in progress',
        description: 'Aggregation is in progress',
        date: '----',
        status: 'processing'
      },
      {
        icon: 'truck',
        title: 'Goods in transit',
        description: 'The goods have been shipped and are on the way',
        date: '----',
        status: 'dispatched'
      },
      {
        icon: 'package',
        title: 'Goods delivered',
        description: 'The goods have arrived',
        date: '----',
        status: 'delivered'
      },
      {
        icon: 'check',
        title: 'Deal completed',
        description: 'The deal has been completed',
        date: '----',
        status: 'completed'
      }
    ];

    if (dealHistory?.data && Array.isArray(dealHistory.data)) {
      dealHistory.data.forEach((deal) => {
        const stageIndex =
          statusMap[deal.status_after as keyof typeof statusMap];
        if (stageIndex !== undefined && stages[stageIndex]) {
          const date = new Date(deal.updated_at);
          const formattedDate = date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
          });

          stages[stageIndex].date = formattedDate;
        }
      });
    }

    return stages;
  }, [dealHistory]);

  const currentStage = useMemo(() => {
    if (
      !dealHistory?.data ||
      !Array.isArray(dealHistory.data) ||
      dealHistory.data.length === 0
    ) {
      return 0;
    }

    const latestDeal = dealHistory.data.reduce((latest, current) => {
      return new Date(current.updated_at) > new Date(latest.updated_at)
        ? current
        : latest;
    });

    return statusMap[latestDeal.status_after as keyof typeof statusMap] ?? 0;
  }, [dealHistory]);

  return (
    <PageContainer>
      <div className='space-y-6'>
        <div className='items-center justify-between max-sm:space-y-4 sm:flex'>
          <div className='space-y-2'>
            <ResponseDetailsBreadcrumb requestId={requestId! as string} />
            <h1 className='flex items-center gap-2 text-2xl font-semibold max-md:hidden'>
              <span>#{responseId.slice(0, 5)}</span>
              <StatusBadge status='open' />
            </h1>
          </div>
          <div className='flex items-center gap-2 sm:gap-4'>
            <button
              disabled
              className='flex items-center gap-2 rounded-[8px] border border-divider-primary bg-white px-3 py-[6px] hover:bg-white'
            >
              <span>Invite members</span>
              <span className='rounded-[15px] border-[0.5px] bg-[#FFFBEB] px-2 py-0.5 text-[#F59E0B]'>
                Coming Soon
              </span>
            </button>
            <Button
              type='button'
              onClick={() => setOpenQuote(true)}
              className='flex items-center gap-2 border border-divider-primary bg-white px-3 py-[10px] hover:bg-white'
            >
              <span className='text-sm font-[500] text-grey-800'>
                View quote
              </span>
              <RfqIcon />
            </Button>
            <Button
              onClick={() => setOpen(true)}
              className='flex items-center gap-2 border border-divider-primary bg-white px-3 py-[10px] text-black hover:bg-white'
            >
              View Timeline
            </Button>
          </div>
        </div>
        <div className='grid gap-6 lg:grid-cols-2'>
          <div className=''>
            <DealWallet balance={0} currency='NGN' />
          </div>
          <div className=''>
            <SellerDetails seller={sellerData?.data} />
          </div>
        </div>
        <ResponseDocuments responseId={responseId as string} />
      </div>
      <Modal
        variant='sidebar'
        title='Deal timeline'
        open={open}
        toggleModal={setOpen}
        className='flex flex-col justify-between'
      >
        <DealTimeline stages={timelineStages} currentStage={currentStage} />
        <div className='flex w-full items-center gap-4'>
          <RaiseDisputeModal transactionId={responseId as string} />
          <Button className='flex-1 bg-brand-primary text-white'>
            Mark as delivered
          </Button>
        </div>
      </Modal>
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
