declare type TransactionChargeLedger = {
  accountManagerId: null | string;
  amount: number;
  createdAt: string;
  id: string;
  isBrydge: boolean;
  isReversed: boolean;
  reconciliationDate: null | string;
  reconciliationStatus: boolean;
  status: number;
  transactionId: string;
  transactionReference: string;
  updatedAt: string;
  updatedBy: null | string;
  virtualAccountId: string;
};

declare type Balance = {
  id: string;
  walletId: string;
  virtualAccountId: string;
  currency: string;
  valueInCents: number;
  createdAt: Date | string;
  isLocked: boolean;
  updatedAt: Date | string;
};

declare type RequestDocument = {
  id: string;
  documentId: string | null;
  domain: string;
  domainId: string | null;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  createdById: string;
};

declare type DocumentRecord = {
  id: string;
  documentId: string;
  transactionId: string;
  createdById: string;
  publicUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type TransactionHistory = {
  recipient_name: string;
  transaction_status: string;
  created_at: string;
  sender_account_name: string;
  vendor_firstname: string;
  vendor_lastname: string;
  isOtc?: boolean;
  balanceId: string;
  reference: string;
  recipientName?: string;
  recipientEmail: string | null;
  requestedDocuments?: RequestDocument[];
  reason: string | null;
  initialValueInCents: number;
  newValueInCents: number;
  balance: Balance;
  feeInCents: number | null;
  acceptTermsOfUseAndPrivacyPolicy: boolean;
  category?: string;
  isSameCurrency: boolean;
  memo: string;
  updatedAt: string;
  destinationAmount: number;
  source_currency: string;
  destination_currency: string;
  conversion: number;
  transaction_type: string;
  status: number;
  vendor_id: string;
  approvalStatus?: string;
  id: string;
  reference_id: string;
  recipientAccountNumber: string | null;
  conversionRate: string;
  transactionReference: string;
  transactionDocumentUrls?: string[];
  description: string;
  receiptUrl?: string;
  isCharge: boolean;
  amount: number;
  accountSource: string;
  paymentMethod: string;
  transactionChargeLedger?: null | TransactionChargeLedger;
  attachments?: DocumentRecord[];
};
