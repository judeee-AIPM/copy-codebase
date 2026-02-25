import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

import { LoginFormValue } from '../schemas';

type VerifyLoginRequest = {
  otp: string;
  user_id: string;
};

export const loginWithEmailAndPassword = async (
  data: LoginFormValue
): Promise<ApiResponse<any>> => {
  const response = await api.post('/auth/login', data);
  return response;
};

export const verifyLogin = async (
  data: VerifyLoginRequest
): Promise<ApiResponse<any>> => {
  const response = await api.post('/auth/verify-login', data);
  return response;
};

export const resendVerifyLoginCode = async (
  id: string
): Promise<ApiResponse<any>> => {
  const response = await api.post(`/auth/resend-otp/${id}`);
  return response;
};
