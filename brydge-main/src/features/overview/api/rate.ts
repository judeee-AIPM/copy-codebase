import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

export const getRates = async (): Promise<ApiResponse<any>> => {
  return await api.get(`/rates/`);
};
