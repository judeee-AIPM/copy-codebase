import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

export type BusinessDetails = {
  business_id: string;
  business_email: string;
  business_phone: string;
  business_sector: string;
  created_at?: string;
  updated_at?: string;
};

export type UpsertBusinessDetailsPayload = {
  business_email: string;
  business_phone: string;
  business_sector: string;
};

export async function getBusinessDetails(
  businessId: string
): Promise<ApiResponse<BusinessDetails>> {
  return await api.get(`/businesses/details/${businessId}`);
}

export async function upsertBusinessDetails(
  businessId: string,
  payload: UpsertBusinessDetailsPayload
): Promise<ApiResponse<BusinessDetails>> {
  return await api.put(`/businesses/details/${businessId}`, payload);
}
