export type Vendor = {
  id: string;
  accountHolderName: string;
  accountNumber: string;
  currency: string;
  bankName: string;
  paymentType?: string;
  bankCode?: string;
  name: string;
  first_name?: string;
  last_name?: string;
  created_at: string;
  reference: string;
  transactions: VendorTransaction[];
  country: string;
  paymentMethod: string;
  countryCode: string;
  email: string;
  swiftCode?: string;
  phone_number?: string;
  routingNumber?: string;
  sortCode?: string;
  mobileMoneyCode?: string;
  bicCode?: string;
  ifscCode?: string;
  bankAddress?: string;
};

export type VendorTransaction = {
  id: string;
  paymentMethod: string;
  createdAt: string;
  amount: string;
  paidFrom: string;
};
