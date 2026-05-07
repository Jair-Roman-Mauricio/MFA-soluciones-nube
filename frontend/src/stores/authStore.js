import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      mfaTempToken: null,

      setAuth: (user, token) => set({ user, token, isAuthenticated: true, mfaTempToken: null }),
      setMfaRequired: (tempToken) => set({ mfaTempToken: tempToken, isAuthenticated: false }),
      logout: () => set({ user: null, token: null, isAuthenticated: false, mfaTempToken: null }),
      updateUser: (data) => set((state) => ({ user: { ...state.user, ...data } })),
    }),
    {
      name: 'techstore-auth',
    }
  )
);
