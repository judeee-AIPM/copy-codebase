import { getRfq } from '@/features/dealroom/api/dealroom';
import { RFQ } from '@/features/dealroom/types';

export const getRfqFetcher = async (url: string): Promise<RFQ> => {
  const id = url.split('/').pop() as string;
  const res = await getRfq(id);
  return res.data;
};
