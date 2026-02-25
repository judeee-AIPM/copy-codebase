import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

import { RequestQuoteFormValue } from '../schemas';
import {
  CreateTaskModulePayload,
  RequestResponse,
  RequestsTableType
} from '../types';

export interface CreateRfqDocPayload {
  created_by: string;
  document_url: string;
  rfq_id: string;
  document_name: string;
}

export interface SellerDetailsType {
  id: string;
  created_by: string;
  bio: string;
  name: string;
  country: string;
  email: string;
  mobile_no: string;
  categories: string[];
  created_at: string;
  updated_at: string;
  deleted_at: string;
}

export interface RfqDocumentType {
  id: string;
  created_by: string;
  rfq_id: string;
  document_name: string;
  document_url: string;
  created_at: string;
  updated_at: string;
  deleted_at: string;
}

export interface DealType {
  id: string;
  status_before: string;
  status_after: string;
  updated_at: string;
}

export interface RfqResponseType {
  id: string;
  created_by: string;
  seller_id: string;
  rfq_id: string;
  seller_name: string;
  quoted_price: number;
  quantity: number;
  measurement: string;
  shipping_terms: string;
  delivery_date: string;
  status: string;
  created_at: string;
  updated_at: string;
  deleted_at: string;
}

export const createBuyRequest = async (
  data: RequestQuoteFormValue
): Promise<ApiResponse<RequestsTableType>> => {
  return await api.post('/request-for-quotes/', data);
};

export const getBuyRequestsByBusiness = async (
  businessId: string
): Promise<ApiResponse<RequestsTableType[]>> => {
  return await api.get(`/request-for-quotes/business/${businessId}`);
};

export const getBuyRequest = async (
  requestId: string
): Promise<ApiResponse<RequestsTableType>> => {
  return await api.get(`/request-for-quotes/${requestId}`);
};

export const getSellerDetails = async (
  sellerId: string
): Promise<ApiResponse<SellerDetailsType>> => {
  return await api.get(`/request-for-quotes/seller/${sellerId}`);
};

export const getResponseDetails = async (
  id: string
): Promise<ApiResponse<RequestResponse>> => {
  return await api.get(`/request-for-quotes/response/single/${id}`);
};
export const getRfq = async (ID: string): Promise<ApiResponse<any>> => {
  return await api.get(`/request-for-quotes/${ID}`);
};
export const getRfqResponses = async (
  rfqId: string
): Promise<ApiResponse<RequestResponse[]>> => {
  return await api.get(`/request-for-quotes/response/${rfqId}`);
};

export const getRfqDocuments = async (
  rfqId: string
): Promise<ApiResponse<RfqDocumentType[]>> => {
  return await api.get(`/request-for-quotes/document/${rfqId}`);
};

export const getRfqDocument = async (
  documentId: string
): Promise<ApiResponse<RfqDocumentType>> => {
  return await api.get(`/request-for-quotes/document/single/${documentId}`);
};
export const getDealHistory = async (
  dealID: string
): Promise<ApiResponse<DealType>> => {
  return await api.get(`/request-for-quotes/deal/${dealID}`);
};

export const createRfqDocument = async (
  data: CreateRfqDocPayload
): Promise<ApiResponse<RfqDocumentType>> => {
  return await api.post(`/request-for-quotes/document`, data);
};

export const createTaskModule = async (
  payload: CreateTaskModulePayload
): Promise<ApiResponse<any>> => {
  return await api.post(`/task-module/`, payload);
};

export const updateRfqResponseStatus = async (
  id: string,
  status: string,
  updated_by: string
): Promise<ApiResponse<any>> => {
  return await api.put(`/request-for-quotes/`, {
    id,
    status,
    updated_by
  });
};
