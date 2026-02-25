import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { encryptedStorage } from '@/lib/secure-storage';

interface User {
  id: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  email: string;
  country_iso: string;
  country_name: string;
  phone_number: string;
}

interface UserState {
  user: User | null;
  setUser: (data: User) => void;
}
export const userStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      setUser: (data: User) => set(() => ({ user: data }))
    }),
    {
      name: 'user',
      storage: createJSONStorage(() => encryptedStorage)
    }
  )
);
