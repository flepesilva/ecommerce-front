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
          await authService.login(credentials)
          // IMPORTANTE: El backend solo retorna {id, message} en /auth/login
          // Necesitamos llamar a /auth/profile para obtener el objeto User completo con el campo 'role'
          // Esto es necesario para verificar si el usuario es admin en el Navbar
          const user = await authService.getProfile()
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
          await authService.register(userData)
          // Al igual que en login, obtenemos el perfil completo después del registro
          const user = await authService.getProfile()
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
          // Intentar hacer logout en el backend, pero no es crítico si falla
          // (puede fallar si las cookies ya expiraron)
          await authService.logout().catch(() => {
            // Ignorar errores de logout - de todas formas limpiamos el estado local
            console.log('⚠️ Logout en backend falló (probablemente cookies expiradas), limpiando estado local')
          })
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
