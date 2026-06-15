import { create } from 'zustand';
import api from '@/lib/api';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'buyer' | 'seller';
  avatar: string;
  storeName?: string;
  storeDescription?: string;
  phone?: string;
  address?: string;
  token: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: Partial<User> & { password: string }) => Promise<{ email: string }>;
  verifyOtp: (email: string, otp: string) => Promise<void>;
  resendOtp: (email: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => Promise<void>;
  initAuth: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  loading: false,

  initAuth: () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('user');
      if (stored) set({ user: JSON.parse(stored) });
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      set({ user: data, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  register: async (formData) => {
    set({ loading: true });
    try {
      const { data } = await api.post('/auth/register', formData);
      set({ loading: false });
      return { email: data.email };
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  verifyOtp: async (email, otp) => {
    set({ loading: true });
    try {
      const { data } = await api.post('/auth/verify-otp', { email, otp });
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data));
      set({ user: data, loading: false });
    } catch (err) {
      set({ loading: false });
      throw err;
    }
  },

  resendOtp: async (email) => {
    await api.post('/auth/resend-otp', { email });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null });
  },

  updateProfile: async (formData) => {
    const { data } = await api.put('/auth/profile', formData);
    const updated = { ...get().user, ...data };
    localStorage.setItem('user', JSON.stringify(updated));
    set({ user: updated as User });
  },
}));
