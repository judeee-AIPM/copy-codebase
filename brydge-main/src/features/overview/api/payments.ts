import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

export const getBusinessTransactions = async (
  id: string,
  dateFrom?: Date,
  dateTo?: Date
): Promise<ApiResponse<any>> => {
  const params = new URLSearchParams();
  if (dateFrom) params.append('dateFrom', dateFrom.toISOString());
  if (dateTo) params.append('dateTo', dateTo.toISOString());
  const url = params.toString()
    ? `/transactions/business/${id}?${params.toString()}`
    : `/transactions/business/${id}`;
  return await api.get(url);
};

export const getBusinessCashflow = async (
  id: string,
  dateFrom?: Date,
  dateTo?: Date
): Promise<ApiResponse<any>> => {
  const params = new URLSearchParams();
  if (dateFrom) params.append('dateFrom', dateFrom.toISOString());
  if (dateTo) params.append('dateTo', dateTo.toISOString());
  const url = params.toString()
    ? `/transactions/cash-inflow/${id}?${params.toString()}`
    : `/transactions/cash-inflow/${id}`;
  return await api.get(url);
};

export const getOutstandingInvoice = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/invoices/overdue-summary/${id}`);
};

export const getTopCustomers = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/invoices/top-customers/${id}`);
};
