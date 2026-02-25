import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

export const getBusinessWallets = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/wallets/business/${id}`);
};
