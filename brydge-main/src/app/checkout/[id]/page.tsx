'use client';
import React from 'react';

import { PageContainer } from '@/components/layout/dashboard';
import { CheckOutForm } from '@/features/invoices/components/payment-link/form';

interface CheckoutProps {
  params: Promise<{
    id: string;
  }>;
}

const Checkout = ({ params }: CheckoutProps) => {
  const { id } = React.use(params);

  return (
    <PageContainer>
      <div className='mx-auto bg-surface-secondary px-4 py-8 lg:px-10 lg:py-16'>
        <CheckOutForm invoiceId={id} />
      </div>
    </PageContainer>
  );
};

export default Checkout;
