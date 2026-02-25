import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

export type ChangePasswordPayload = {
  user_id: string;
  current_password: string;
  new_password: string;
};

export type ChangePinPayload = {
  business_id: string;
  current_pin: string;
  new_pin: string;
};

export type UpdateDetailsPayload = {
  user_id: string;
  contact: {
    contact: string;
    contact_type: string;
  };
};

export const changePassword = async (
  data: ChangePasswordPayload
): Promise<ApiResponse<any>> => {
  return await api.post('/users/change-password', data);
};

export const changePin = async (
  data: ChangePinPayload
): Promise<ApiResponse<any>> => {
  return await api.patch('/transactions/change-transaction-pin', data);
};

export const changeDetails = async (
  data: UpdateDetailsPayload
): Promise<ApiResponse<any>> => {
  return await api.post('/users/update', data);
};

export const directorsList = async (
  business_id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/users/directors/${business_id}`);
};
