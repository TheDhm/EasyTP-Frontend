import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '@/lib/api';
import { queryClient } from '@/lib/react-query';
import type { User, LoginRequest, SignupRequest, APIError } from '@/types/api';

interface AuthState {
  // State
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (credentials: LoginRequest) => Promise<void>;
  signup: (userData: SignupRequest) => Promise<void>;
  logout: () => void;
  continueAsGuest: (turnstileToken: string) => Promise<void>;
  refreshAuth: () => Promise<boolean>;
  clearError: () => void;

  // Internal actions
  setTokens: (access: string, refresh: string) => void;
  setUser: (user: User) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      login: async (credentials: LoginRequest) => {
        try {
          set({ isLoading: true, error: null });

          const response = await apiClient.login(credentials);

          set({
            user: response.user,
            accessToken: response.access,
            refreshToken: response.refresh,
            isAuthenticated: true,
            isLoading: false,
          });

          // Store token in localStorage for API client
          localStorage.setItem('access_token', response.access);
          localStorage.setItem('refresh_token', response.refresh);

        } catch (error) {
          const apiError = error as APIError;
          set({
            error: apiError.message || 'Login failed',
            isLoading: false,
            isAuthenticated: false,
            user: null,
            accessToken: null,
            refreshToken: null,
          });
          throw error;
        }
      },

      signup: async (userData: SignupRequest) => {
        try {
          set({ isLoading: true, error: null });

          const response = await apiClient.signup(userData);

          set({
            user: response.user,
            accessToken: response.access,
            refreshToken: response.refresh,
            isAuthenticated: true,
            isLoading: false,
          });

          localStorage.setItem('access_token', response.access);
          localStorage.setItem('refresh_token', response.refresh);

        } catch (error) {
          const apiError = error as APIError;
          set({
            error: apiError.message || 'Signup failed',
            isLoading: false,
            isAuthenticated: false,
            user: null,
            accessToken: null,
            refreshToken: null,
          });
          throw error;
        }
      },

      continueAsGuest: async (turnstileToken: string) => {
        try {
          set({ isLoading: true, error: null });

          const response = await apiClient.continueAsGuest({ turnstile_token: turnstileToken });

          set({
            user: response.user,
            accessToken: response.access,
            refreshToken: response.refresh,
            isAuthenticated: true,
            isLoading: false,
          });

          localStorage.setItem('access_token', response.access);
          localStorage.setItem('refresh_token', response.refresh);

        } catch (error) {
          const apiError = error as APIError;
          set({
            error: apiError.message || 'Guest access failed',
            isLoading: false,
          });
          throw error;
        }
      },

      logout: () => {
        // Call API logout in background (don't await)
        // localStorage first: another tab may have rotated the token this tab remembers.
        apiClient.logout(localStorage.getItem('refresh_token') ?? get().refreshToken).catch(console.error);

        // Clear state immediately
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
          error: null,
        });

        // Clear localStorage
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      },

      refreshAuth: async (): Promise<boolean> => {
        // localStorage, not this tab's in-memory state: refresh tokens are single-use
        // (rotated and revoked on every refresh), and another tab may have rotated it.
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) {
          // Another tab logged out: follow it, don't revive the session from memory.
          get().logout();
          return false;
        }
        try {
          const response = await apiClient.refreshToken({ refresh: refreshToken });

          // Logged out while the request was in flight: drop the new tokens.
          if (localStorage.getItem('refresh_token') !== refreshToken) return false;

          set({
            accessToken: response.access,
            // Update refresh token if backend provides a new one (token rotation)
            ...(response.refresh && { refreshToken: response.refresh }),
          });

          localStorage.setItem('access_token', response.access);
          if (response.refresh) {
            localStorage.setItem('refresh_token', response.refresh);
          }
          return true;

        } catch (error) {
          // Another tab won the race and already stored a newer token: adopt it
          // instead of logging every tab out.
          const latest = localStorage.getItem('refresh_token');
          if (latest && latest !== refreshToken) {
            set({ refreshToken: latest, accessToken: localStorage.getItem('access_token') });
            return true;
          }
          // Network errors and throttling are not a reason to log out (it deletes a
          // guest's account and files): rethrow so React Query retries.
          if ((error as APIError).status !== 401) throw error;
          // Token rejected, logout user
          get().logout();
          return false;
        }
      },

      clearError: () => set({ error: null }),
      setTokens: (access: string, refresh: string) => set({ accessToken: access, refreshToken: refresh }),
      setUser: (user: User) => set({ user }),
      setLoading: (loading: boolean) => set({ isLoading: loading }),
      setError: (error: string | null) => set({ error }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: () => (state) => {
        // Sync localStorage with persisted state on hydration
        if (state?.accessToken) {
          localStorage.setItem('access_token', state.accessToken);
        }
        if (state?.refreshToken) {
          localStorage.setItem('refresh_token', state.refreshToken);
        }
      },
    }
  )
);

// Cached API data (lab passwords, file lists) belongs to one user: drop it when the user changes.
useAuthStore.subscribe((state, prev) => {
  if (state.user?.id !== prev.user?.id) queryClient.clear();
});

// Follow logins, logouts and token rotations made in other tabs.
window.addEventListener('storage', (event) => {
  if (event.key === 'auth-storage' && event.newValue) useAuthStore.persist.rehydrate();
});
