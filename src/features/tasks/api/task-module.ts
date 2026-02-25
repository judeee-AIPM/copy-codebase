import { TasksTableType } from '@/features/dealroom/types';
import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

export const getFullTasks = async (
  business_id: string
): Promise<ApiResponse<TasksTableType[]>> => {
  return await api.get(`/task-module/business/${business_id}`);
};

export const getTask = async (
  id: string
): Promise<ApiResponse<TasksTableType>> => {
  return await api.get(`/task-module/${id}`);
};

export const submitDocument = async (
  data: Record<string, any>
): Promise<ApiResponse<any>> => {
  return await api.post('/task-module/response', data);
};
