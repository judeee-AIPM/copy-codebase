'use client';
import { useParams } from 'next/navigation';

// import MockVendorsData from '@/constants/data/vendors.json';
import { VendorDetails } from '@/features/vendors/components';

export default function IndividualCustomerPage() {
  const { vendorId } = useParams();
  // const vendor = MockVendorsData.find((v) => v.id === vendorId);

  return <VendorDetails vendorID={vendorId} />;
}
