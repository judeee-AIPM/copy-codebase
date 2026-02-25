export enum CustomerType {
  business = 'business',
  individual = 'individual'
}

// export type Address = {
//   id?: string;
//   street: null | string;
//   houseNumber: null | string;
//   city: string;
//   state: string;
//   addressLine1: null | string;
//   addressLine2?: null | string;
//   country: string;
//   zipCode: null | string;
// };

export type CustomerInvoiceItem = {
  id: string;
  description: string;
  status: string;
  due_date: string;
  issued_date: string;
  user_id: string;
  total_amount: number;
  created_at: Date;
};
export type CustomerInvoice = {
  invoices: CustomerInvoiceItem[];
  sums: {
    PAID: number;
    UNPAID: number;
    OVERDUE: number;
    DRAFT: number;
  };
  counts: {
    PAID: number;
    UNPAID: number;
    OVERDUE: number;
    DRAFT: number;
  };
};

export type Address = {
  id: string;
  customer_id: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  address_type: 'billing' | 'shipping';
};

export type Customer = {
  id: string;
  email: string;
  name: string;
  mobile_number: string;
  created_at: Date;
  addresses: null | Address[];
};

export type EditAddress = {
  id: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
};

export type EditCustomer = {
  id: string;
  name: string;
  mobile_number: string;
  addresses: null | EditAddress[];
};
