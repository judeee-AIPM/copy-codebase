// import { type } from 'os';

import { api } from '@/lib/api-client';
// import { sleep } from '@/lib/utils';
import { ApiResponse } from '@/types/api';

import { CreateTaxFormValue } from '../schemas';

export type GetInvoicesParams = {
  status: string;
  dateFrom: string;
  dateTo: string;
  page: number;
  limit: number;
};

export const getInvoices = async (
  business_id: string
): Promise<ApiResponse<any>> => {
  const response = await api.get(`/invoices/business/${business_id}`);
  return response;
};

type TaxPayload = CreateTaxFormValue;

export const createTax = async (
  data: TaxPayload
): Promise<ApiResponse<any>> => {
  const response = await api.post('/invoices/tax/business', data);
  return response;
};

type InvoiceTax = {
  id: string;
  business_id: string;
  tax_title: string;
  tax_rate: number;
  tax_type: string;
};
export interface UpdateInvoiceItemPayload {
  id?: string;
  item: string;
  quantity: number;
  unit_price: number;
}

export interface UpdateInvoiceTaxPayload {
  tax_title: string;
  tax_rate: number;
  tax_type: string;
}

export interface UpdateInvoicePayload {
  id: string;

  description?: string;
  status: 'draft' | 'unpaid' | 'paid';

  due_date: string;
  issued_date: string;

  discount: number;
  discount_type: 'percentage' | 'fixed';

  currency: string;

  sub_total: number;
  total_taxes: number;
  total_amount: number;

  invoice_items: UpdateInvoiceItemPayload[];
  applied_taxes: UpdateInvoiceTaxPayload[];
}

export const getInvoiceTaxes = async (
  business_id: string
): Promise<ApiResponse<InvoiceTax[]>> => {
  return await api.get(`/invoices/tax/business/${business_id}`);
};

export type Customer = {
  id: string;
  email: string;
  name: string;
  mobile_number: string;
};

export const getCustomers = async (
  business_id: string
): Promise<ApiResponse<Customer[]>> => {
  return await api.get(`/customers/business/${business_id}`);
};

export const createInvoice = async (data: any): Promise<ApiResponse<any>> => {
  const response = await api.post('/invoices/', data);
  return response;
};

export const getInvoice = async (id: string): Promise<ApiResponse<any>> => {
  return await api.get(`/invoices/${id}`);
};

export const updateInvoice = async (
  payload: UpdateInvoicePayload
): Promise<ApiResponse<any>> => {
  return api.put('/invoices/', payload);
};

export const getInvoiceOverview = async (
  business_id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/invoices/overview/${business_id}`);
};

export const getWalletCurrencies = async (): Promise<ApiResponse<any>> => {
  return await api.get('/wallets/currencies');
};

export const sendInvoice = async (id: string): Promise<ApiResponse<any>> => {
  const response = await api.post(`/invoices/send-invoice/${id}`);
  return response;
};

export const getExchangeRate = async ({
  amount,
  from_currency_iso2,
  to_currency_iso2,
  from_currency,
  to_currency
}: {
  amount: number;
  from_currency_iso2: string;
  to_currency_iso2: string;
  from_currency: string;
  to_currency: string;
}): Promise<ApiResponse<any>> => {
  return api.post('/payment-link/exchange-rate', {
    amount,
    from_currency_iso2,
    to_currency_iso2,
    from_currency,
    to_currency
  });
};

export const createPaymentLink = async (data: {
  amount: number;
  currency_iso2: string;
  customer_id: string;
  type: string;
  rate_id?: string;
  account_name: string;
  account_number: string;
  provider_name: string;
  bank_code: string;
  currency: string;
}): Promise<ApiResponse<any>> => {
  return await api.post('/payment-link/', data);
};

export const confirmPaymentMade = async (data: {
  order_id: string;
  token: string;
  invoice_id: string;
}): Promise<ApiResponse<any>> => {
  return await api.post('/payment-link/payment-made', data);
};

export const getBusinessWallets = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/wallets/business/${id}`);
};
