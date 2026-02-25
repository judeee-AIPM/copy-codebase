import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

export const getBusinessTransactions = async (
  id: string,
  status?: string,
  page: number = 1,
  pageSize: number = 20,
  dateFrom?: Date | string,
  dateTo?: Date | string,
  currency?: string
): Promise<ApiResponse<any>> => {
  const params = new URLSearchParams();

  const statusTypeMap: Record<string, string> = {
    sent: 'debit',
    received: 'credit',
    all: 'all'
  };

  if (status && statusTypeMap[status]) {
    params.append('type', statusTypeMap[status]);
  }

  params.append('page', page.toString());
  params.append('page_size', pageSize.toString());

  const toDateOnly = (d: Date | string) => {
    if (!d) return undefined as unknown as string;
    if (typeof d === 'string') return d;
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  if (dateFrom) {
    params.append('dateFrom', toDateOnly(dateFrom));
  }

  if (dateTo) {
    params.append('dateTo', toDateOnly(dateTo));
  }

  if (currency) {
    params.append('currency', currency.toUpperCase());
  }

  const url = `/transactions/business/${id}?${params.toString()}`;

  return await api.get(url);
};

export const getBusinessVendors = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/vendors/business/${id}`);
};

export const getVendor = async (
  id: string | string[]
): Promise<ApiResponse<any>> => {
  return await api.get(`/vendors/${id}`);
};

export const getBusinessWallets = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/wallets/business/${id}`);
};

export const generateQuote = async (data: any): Promise<ApiResponse<any>> => {
  return await api.post(`/payouts/generate-quote`, data);
};

export const getRate = async (data: any): Promise<ApiResponse<any>> => {
  return await api.post(`/payouts/rate`, data);
};

export const requestPayment = async (data: any): Promise<ApiResponse<any>> => {
  return await api.post(`/payouts/request-payout`, data);
};

export const getTransactionPin = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/transactions/transaction-pin/${id}`);
};

export const getTransaction = async (id: string): Promise<ApiResponse<any>> => {
  return await api.get(`/transactions/${id}`);
};

export const createTransactionPin = async (
  data: any
): Promise<ApiResponse<any>> => {
  return await api.post(`/transactions/transaction-pin`, data);
};

export const initTransactionPinreset = async (
  data: any
): Promise<ApiResponse<any>> => {
  return await api.post(`/transactions/transaction-pin/init-reset`, data);
};

export const transactionPinreset = async (
  data: any
): Promise<ApiResponse<any>> => {
  return await api.patch(`/transactions/transaction-pin`, data);
};
