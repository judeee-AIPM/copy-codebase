'use client';
import { useState } from 'react';

import { PageContainer } from '@/components/layout/dashboard';
import { InvoicesHeader } from '@/features/invoices/components/header';
import InvoiceTable from '@/features/invoices/components/invoice-table';
import PaymentVerificationPrompt from '@/features/payments/components/verification-prompt';

const InvoicesPage = () => {
  const [status, setStatus] = useState<string>('all');

  return (
    <PageContainer>
      <div className='w-full space-y-6'>
        <PaymentVerificationPrompt />
        <InvoicesHeader status={status} onStatusChange={setStatus} />
        <InvoiceTable status={status} />
      </div>
    </PageContainer>
  );
};

export default InvoicesPage;
