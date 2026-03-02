import { create } from 'zustand';
import { authAPI } from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  loading: false,
  error: null,
  authenticated: false,

  // Initialize auth from localStorage
  initAuth: () => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      set({ loading: true, authenticated: true });
      authAPI
        .getCurrentUser()
        .then((res) => {
          set({ user: res.data.data, loading: false, authenticated: true });
        })
        .catch(() => {
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          set({ loading: false, authenticated: false, user: null });
        });
    }
  },

  // Login
  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const res = await authAPI.login(email, password);
      const { user, accessToken, refreshToken } = res.data.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      set({ user, loading: false, authenticated: true });
      return true;
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Login failed';
      set({ error: errorMsg, loading: false, authenticated: false });
      return false;
    }
  },

  // Register
  register: async (userData) => {
    set({ loading: true, error: null });
    try {
      const res = await authAPI.register(userData);
      const { user, accessToken, refreshToken } = res.data.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      set({ user, loading: false, authenticated: true });
      return true;
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Registration failed';
      set({ error: errorMsg, loading: false, authenticated: false });
      return false;
    }
  },

  // Logout
  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({ user: null, authenticated: false });
  },

  // Check if authenticated (now reactive!)
  isAuthenticated: () => get().authenticated,

  // Check if admin
  isAdmin: () => {
    const user = get().user;
    return user && user.role === 'admin';
  },
}));
