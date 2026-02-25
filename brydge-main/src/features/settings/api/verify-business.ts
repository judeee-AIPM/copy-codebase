import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

type Country = {
  country_iso: string;
  country_name: string;
};

export const getCountries = async (): Promise<ApiResponse<Country[]>> => {
  return await api.get('/countries/get-countries');
};

export const verifyBusiness = async (
  data: FormData
): Promise<ApiResponse<any>> => {
  const response = await api.post('/businesses/verify-business', data);
  return response;
};
