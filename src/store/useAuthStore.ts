import { create } from 'zustand';
import type { User } from '../types';
import { mockUsers } from '../services/mockData';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  switchRole: (role: string) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (username: string, password: string) => {
    set({ isLoading: true });
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const user = mockUsers.find(u => u.username === username);
    
    if (user && password === '123456') {
      set({ user, isAuthenticated: true, isLoading: false });
      localStorage.setItem('auth_user', JSON.stringify(user));
      return true;
    }
    
    set({ isLoading: false });
    return false;
  },

  logout: () => {
    set({ isLoading: true });
    setTimeout(() => {
      set({ user: null, isAuthenticated: false, isLoading: false });
      localStorage.removeItem('auth_user');
    }, 300);
  },

  switchRole: (role: string) => {
    const { user } = get();
    if (!user) return;
    
    const targetUser = mockUsers.find(u => u.role === role);
    if (targetUser) {
      set({ user: targetUser });
      localStorage.setItem('auth_user', JSON.stringify(targetUser));
    }
  },
}));

const storedUser = localStorage.getItem('auth_user');
if (storedUser) {
  try {
    const user = JSON.parse(storedUser);
    useAuthStore.setState({ user, isAuthenticated: true });
  } catch (e) {
    localStorage.removeItem('auth_user');
  }
}
