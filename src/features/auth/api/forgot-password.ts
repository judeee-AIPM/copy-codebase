import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

import { ForgotPasswordFormValue } from '../schemas';

export const sendResetPasswordEmail = async (
  data: ForgotPasswordFormValue
): Promise<ApiResponse<any>> => {
  const response = await api.post('/auth/init-password-reset', data);
  return response;
};

export const resetPassword = async (data): Promise<ApiResponse<any>> => {
  const response = await api.post('/auth/reset-password', data);
  return response;
};
