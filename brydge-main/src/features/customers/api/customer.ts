import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

import { CreateCustomerFormValue } from '../schemas';
import { Customer, EditCustomer } from '../types';

export const getCustomers = async (
  business_id: string
): Promise<ApiResponse<Customer[]>> => {
  return await api.get(`/customers/business/${business_id}`);
};

type CustomerPayload = CreateCustomerFormValue;

export const createCustomer = async (
  data: CustomerPayload
): Promise<ApiResponse<any>> => {
  const response = await api.post('/customers/', data);
  return response;
};

export const getCustomer = async (id: string): Promise<ApiResponse<any>> => {
  return await api.get(`/customers/${id}`);
};

export const getCustomerInvoices = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/invoices/customer/${id}`);
};

export const editCustomer = async (
  data: EditCustomer
): Promise<ApiResponse<any>> => {
  const response = await api.put('/customers/', data);
  return response;
};

export const deleteCustomer = async (id: string): Promise<ApiResponse<any>> => {
  return await api.delete(`/customers/${id}`);
};
