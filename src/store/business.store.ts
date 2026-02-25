import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { encryptedStorage } from '@/lib/secure-storage';

export interface Business {
  id: string;
  name: string;
  type: string;
  type_id: string;
  type_name: string;
  created_at: string;
  updated_at: string;
  verification_status: string | null;
}

interface BusinessState {
  business: Business | null;
  setBusiness: (data: Business) => void;
  clearBusiness: () => void;
}

export const businessStore = create<BusinessState>()(
  persist(
    (set) => ({
      business: null,
      setBusiness: (data: Business) => set({ business: data }),
      clearBusiness: () => set({ business: null })
    }),
    {
      name: 'business_store',
      storage: createJSONStorage(() => encryptedStorage)
    }
  )
);
