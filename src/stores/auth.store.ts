import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { User, LoginRequest, RegisterRequest } from '@/types'
import { authService } from '@/services/auth'

interface AuthStore {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null

  login: (credentials: LoginRequest) => Promise<void>
  register: (userData: RegisterRequest) => Promise<void>
  logout: () => Promise<void>
  getProfile: () => Promise<void>
  setError: (error: string | null) => void
  clearError: () => void
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      login: async (credentials: LoginRequest) => {
        try {
          set({ isLoading: true, error: null })
          const user = await authService.login(credentials)
          set({ user, isAuthenticated: true, isLoading: false })
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Error al iniciar sesión'
          set({
            error: Array.isArray(errorMessage) ? errorMessage[0] : errorMessage,
            isLoading: false
          })
          throw error
        }
      },

      register: async (userData: RegisterRequest) => {
        try {
          set({ isLoading: true, error: null })
          const user = await authService.register(userData)
          set({ user, isAuthenticated: true, isLoading: false })
        } catch (error: any) {
          const errorMessage = error.response?.data?.message || 'Error al registrarse'
          set({
            error: Array.isArray(errorMessage) ? errorMessage[0] : errorMessage,
            isLoading: false
          })
          throw error
        }
      },

      logout: async () => {
        try {
          set({ isLoading: true })
          await authService.logout()
          set({ user: null, isAuthenticated: false, isLoading: false })
        } catch (error) {
          set({ isLoading: false })
          // Limpiar estado aunque el logout falle
          set({ user: null, isAuthenticated: false })
        }
      },

      getProfile: async () => {
        try {
          set({ isLoading: true })
          const user = await authService.getProfile()
          set({ user, isAuthenticated: true, isLoading: false })
        } catch (error: any) {
          set({ user: null, isAuthenticated: false, isLoading: false })
          throw error
        }
      },

      setError: (error: string | null) => set({ error }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
)
