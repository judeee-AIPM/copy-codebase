'use client';

import { useParams } from 'next/navigation';
import useSWR from 'swr';

import { getCustomer } from '@/features/customers/api';
import { CustomerDetails } from '@/features/customers/components';

export default function IndividualCustomerPage() {
  const { customerId } = useParams() as { customerId: string };
  const { data } = useSWR(customerId ? `/customers/${customerId}` : null, () =>
    getCustomer(customerId)
  );

  return <>{data && <CustomerDetails customer={data?.data} />}</>;
}
