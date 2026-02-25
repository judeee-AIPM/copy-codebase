'use client';
import useSWR from 'swr';

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getRfqDocuments } from '@/features/dealroom/api';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { userStore } from '@/store/user.store';

import { SendDocumentModal } from '../modals';

import { DocumentsReceivedTable } from './documents-received';
import { DocumentsSentTable } from './documents-sent';

const TabsData = (
  i18n: TFunction<'buy_dealroom.response_details.documents'>
) => [
  {
    label: i18n('tabs.documents_sent'),
    value: 'sent'
  },
  {
    label: i18n('tabs.documents_received'),
    value: 'received'
  }
];

type ResponseDocumentsProps = {
  responseId: string;
};

export const ResponseDocuments = ({ responseId }: ResponseDocumentsProps) => {
  const t = useTranslations('buy_dealroom.response_details.documents');
  const user = userStore((state) => state.user);

  const { data, isLoading } = useSWR(
    responseId ? `/request-for-quotes/document/${responseId}` : null,
    () => getRfqDocuments(responseId)
  );

  const documents = data?.data || [];

  const documentsSent = documents.filter((doc) => doc.created_by === user?.id);
  const documentsReceived = documents.filter(
    (doc) => doc.created_by !== user?.id
  );

  return (
    <Tabs defaultValue='sent' className='w-full'>
      <div className='flex w-full justify-between'>
        <TabsList className='mb-4 w-full justify-start rounded-none border-b border-divider-secondary bg-transparent p-0'>
          {TabsData(t).map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label} (
              {tab.value === 'sent'
                ? documentsSent.length
                : documentsReceived.length}
              )
            </TabsTrigger>
          ))}
        </TabsList>
        <SendDocumentModal responseId={responseId as string} />
      </div>
      <TabsContent value='sent'>
        <DocumentsSentTable documents={documentsSent} isLoading={isLoading} />
      </TabsContent>

      <TabsContent value='received'>
        <DocumentsReceivedTable
          documents={documentsReceived}
          isLoading={isLoading}
        />
      </TabsContent>
    </Tabs>
  );
};
