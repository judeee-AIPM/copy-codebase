'use client';

import { RecentTransactionsDataType } from '@/features/overview/components/recent-transactions/columns';
import { TransactionHistory } from '@/features/payments/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { ModalProps } from '@/types';

import TransactionDetailsSlideOver from './desktop-slide-over';
import TransactionDetailsMobile from './mobile';

export type Transaction = RecentTransactionsDataType & {
  transactionReference: string;
  description: string;
  sourceCurrency: string;
  destinationCurrency: string;
  charge: number;
  recipientAccountNumber: string;
  status: string;
};

export default function TransactionDetails(
  props: ModalProps & { transaction: TransactionHistory }
) {
  const isMobile = useIsMobile();
  return isMobile ? (
    <TransactionDetailsMobile {...props} />
  ) : (
    <TransactionDetailsSlideOver {...props} />
  );
}
