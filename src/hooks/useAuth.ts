import { useAuthStore } from '@/stores/auth.store'

export function useAuth() {
  return {
    user: useAuthStore((state) => state.user),
    isAuthenticated: useAuthStore((state) => state.isAuthenticated),
    isLoading: useAuthStore((state) => state.isLoading),
    error: useAuthStore((state) => state.error),
    login: useAuthStore((state) => state.login),
    register: useAuthStore((state) => state.register),
    logout: useAuthStore((state) => state.logout),
    getProfile: useAuthStore((state) => state.getProfile),
  }
}
