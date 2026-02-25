// import useSWR from 'swr';

// // import { api } from '@/lib/api-client';
// import { sleep } from '@/lib/utils';

// import { WalletsKeys } from './keys';

// async function getAllWallets() {
//   try {
//     await sleep(3000);
//     return [
//       {
//         accountName: 'Better Life',
//         accountNumber: '1238909837',
//         balance: 1420000,
//         bankName: 'Globus Bank',
//         currency: 'NGN',
//         id: '3',
//         isBrydge: true
//       },
//       {
//         accountName: 'Account 1',
//         accountNumber: '1234588122736',
//         balance: 15600,
//         bankName: 'Chase Bank',
//         currency: 'KES',
//         id: '1',
//         isBrydge: false
//       },
//       {
//         accountName: 'Fidelity Wema',
//         accountNumber: '678909837',
//         balance: 200,
//         bankName: 'Jaiz Bank',
//         currency: 'XAF',
//         id: '2',
//         isBrydge: false
//       }
//     ];
//   } catch {} // const res = await api.get('/');
// }

// export const useGetAllWallets = () => {
//   const res = useSWR(WalletsKeys.getAllWallets(), getAllWallets);
//   return { ...res };
// };

import { api } from '@/lib/api-client';
import { ApiResponse } from '@/types/api';

export const getBusinessWallets = async (
  id: string
): Promise<ApiResponse<any>> => {
  return await api.get(`/wallets/business/${id}`);
};

export const getWalletCurrencies = async (): Promise<ApiResponse<any>> => {
  return await api.get('/wallets/currencies');
};

export const requestWallet = async (data): Promise<ApiResponse<any>> => {
  return await api.post(`/wallets/`, data);
};
