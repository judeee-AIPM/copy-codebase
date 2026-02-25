import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

import {
  BusinessInformationFormValue,
  PersonalInformationFormValue
} from '../schemas';

type ActivateAccountRequest = {
  token: string;
};

export const verifySignup = async (
  data: ActivateAccountRequest
): Promise<ApiResponse<any>> => {
  const response = await api.post(`/auth/activate-account`, data);
  return response;
};

export const resendVerifySignupCode = async (
  id: string
): Promise<ApiResponse<any>> => {
  const response = await api.post(`/auth/resend-activation/${id}`);
  return response;
};

type SignupPayload = (PersonalInformationFormValue &
  BusinessInformationFormValue) & {
  business_email?: string;
  business_phone?: string;
  business_sector?: string;
};

export const signupUser = async (
  data: SignupPayload
): Promise<ApiResponse<any>> => {
  const response = await api.post('/auth/create-account', data);
  return response;
};

type BusinessType = {
  type: string;
  name: string;
  description: string;
};

export const getBusinessTypes = async (): Promise<
  ApiResponse<BusinessType[]>
> => {
  return await api.get('/businesses/types/get-business-types');
};

type Country = {
  country_iso: string;
  country_name: string;
};

export const getCountries = async (): Promise<ApiResponse<Country[]>> => {
  return await api.get('/countries/get-countries');
};
