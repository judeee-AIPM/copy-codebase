import { toast } from 'sonner';

import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

export const getCountries = async (): Promise<ApiResponse<any>> => {
  return await api.get(`/payment-methods/payment-countries`);
};

export const getPaymentMethods = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/payment-methods/country/${id}`);
};

export const getBanks = async (id: string): Promise<ApiResponse<any>> => {
  return await api.get(`/payment-methods/banks/${id}`);
};

export const getOperators = async (id: string): Promise<ApiResponse<any>> => {
  return await api.get(`/payment-methods/mobile-money-operators/${id}`);
};

export const getCurrencies = async (id: string): Promise<ApiResponse<any>> => {
  return await api.get(`/payment-methods/banks/currencies/${id}`);
};

export const createVendor = async (data: any): Promise<ApiResponse<any>> => {
  const response = await api.post('/vendors/', data);
  return response;
};

export const resolveAccountNumber = async (data: {
  currency: string;
  account_number: string;
  bank_code?: string;
  mobile_money_code?: string;
  type: 'mobile_money' | 'bank_account';
}): Promise<ApiResponse<any>> => {
  try {
    const response = await api.post('/vendors/validate/account', data);
    return response;
  } catch (error) {
    toast.error(error?.message);
  }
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

export const deleteVendor = async (id: string): Promise<ApiResponse<any>> => {
  return await api.delete(`/vendors/${id}`);
};

export const updateVendor = async (
  id: string,
  data: any
): Promise<ApiResponse<any>> => {
  const response = await api.put(`/vendors/${id}`, data);
  return response;
};
