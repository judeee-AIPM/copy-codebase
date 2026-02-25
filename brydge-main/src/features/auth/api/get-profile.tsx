import useSWR from 'swr';

// import { api } from '@/lib/api-client';

import { ApiResponse } from '@/types/api';

export const getUserProfile = async (): Promise<ApiResponse<any>> => {
  //   await api.get('user/profile');
  return { data: {}, message: '', map: '' };
};

const ProfileKey = ['profile'];

type UseGetUserProfileOptions = {
  discussionId?: string;
};

export const useGetUserProfile = ({}: UseGetUserProfileOptions = {}) => {
  return useSWR(ProfileKey, getUserProfile, {});
};
