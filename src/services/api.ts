import axios, { AxiosInstance, AxiosError } from 'axios'
import { ApiErrorResponse } from '@/types'

const baseURL = (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:3000'

// Helper to build full image URLs
export const getImageUrl = (path: string | null | undefined): string => {
  if (!path) return 'https://via.placeholder.com/40'
  if (path.startsWith('http://') || path.startsWith('https://')) return path
  // Use base URL directly without removing /api since backend doesn't use it
  return `${baseURL}${path}`
}

/**
 * Instancia de Axios configurada para autenticación basada en cookies httpOnly
 *
 * IMPORTANTE: withCredentials: true
 * - Permite que el navegador envíe cookies automáticamente en cada petición
 * - Las cookies (access_token, refresh_token) son httpOnly (no accesibles desde JS)
 * - El backend debe configurar CORS correctamente:
 *   - Access-Control-Allow-Origin: http://localhost:5173 (NO usar '*')
 *   - Access-Control-Allow-Credentials: true
 *   - Access-Control-Allow-Headers: Content-Type, Accept
 */
const api: AxiosInstance = axios.create({
  baseURL,
  withCredentials: true, // CRÍTICO: permite envío automático de cookies httpOnly
})

let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: any) => void
  reject: (reason?: any) => void
}> = []

const processQueue = (error: Error | null = null, token: string | null = null) => {
  failedQueue.forEach(promise => {
    if (error) {
      promise.reject(error)
    } else {
      promise.resolve(token)
    }
  })
  failedQueue = []
}

// Request interceptor para verificar y refrescar token antes de cada petición
api.interceptors.request.use(
  async (config) => {
    // No intentar refresh en la petición de refresh misma
    if (config.url?.includes('/auth/refresh') || 
        config.url?.includes('/auth/login') || 
        config.url?.includes('/auth/register')) {
      return config
    }

    // No podemos verificar cookies desde document.cookie porque están en dominio diferente
    // Las cookies se envían automáticamente con withCredentials: true
    // El backend responderá con 401 si el access_token expiró, y ahí intentaremos refresh
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

/**
 * Response interceptor para manejar refresh token automático cuando hay 401
 *
 * Flujo esperado:
 * 1. Usuario hace petición → Access token expiró → Backend responde 401
 * 2. Interceptor detecta 401 → Llama a /auth/refresh automáticamente
 * 3. Backend valida refresh_token (en cookie httpOnly) → Devuelve nuevo access_token (en cookie)
 * 4. Interceptor reintenta la petición original con el nuevo access_token
 * 5. Si el refresh_token también expiró → Logout y redirect a /login
 */
api.interceptors.response.use(
  response => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as any

    // Log detallado del error para debugging
    console.group('🔴 API Error Detected')
    console.log('Status:', error.response?.status)
    console.log('URL:', error.config?.url)
    console.log('Method:', error.config?.method?.toUpperCase())
    console.log('Has Retried:', originalRequest._retry)
    console.log('Error Message:', error.response?.data?.message)
    console.groupEnd()

    // Solo procesar errores 401 (Unauthorized) que no se hayan reintentado
    if (error.response?.status === 401 && !originalRequest._retry) {
      // No intentar refresh si ya estamos en las rutas de auth o logout
      if (originalRequest.url?.includes('/auth/refresh') ||
          originalRequest.url?.includes('/auth/login') ||
          originalRequest.url?.includes('/auth/register') ||
          originalRequest.url?.includes('/auth/logout')) {
        console.warn('⚠️ 401 en endpoint de auth/logout, no se intenta refresh')
        return Promise.reject(error)
      }

      // Si ya hay un refresh en progreso, encolar esta petición
      if (isRefreshing) {
        console.log('⏳ Refresh ya en progreso, encolando petición...')
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then(() => {
            console.log('✅ Petición desencolada, reintentando:', originalRequest.url)
            return api(originalRequest)
          })
          .catch((err) => {
            console.error('❌ Petición desencolada falló:', err)
            return Promise.reject(err)
          })
      }

      // Marcar que ya intentamos refrescar para evitar loops infinitos
      originalRequest._retry = true
      isRefreshing = true

      try {
        console.group('🔄 Intentando refrescar token...')
        console.log('Endpoint:', '/auth/refresh')
        console.log('Cookies enviadas automáticamente:', 'refresh_token (httpOnly)')
        console.log('Cookies visibles en JS:', document.cookie || '(ninguna - las httpOnly no se muestran)')
        console.log('')
        console.log('⚠️ IMPORTANTE: Revisa en DevTools > Network > refresh > Request Headers')
        console.log('   Busca el header "Cookie:" y verifica si hay cookies duplicadas')
        console.log('   Ejemplo de problema: Cookie: refresh_token=xxx; refresh_token=yyy')
        console.log('')

        const refreshResponse = await api.post('/auth/refresh')

        console.log('✅ Refresh exitoso!')
        console.log('Status:', refreshResponse.status)
        console.log('Nuevas cookies recibidas:', 'access_token, refresh_token actualizados')
        console.groupEnd()

        // Reset del flag de refreshing
        isRefreshing = false

        // Procesar todas las peticiones en cola
        processQueue(null, '')

        console.log('🔁 Reintentando petición original:', originalRequest.url)
        return api(originalRequest)
      } catch (refreshError: any) {
        console.group('❌ Error al refrescar token')
        console.error('Status:', refreshError.response?.status)
        console.error('Message:', refreshError.response?.data?.message)
        console.error('Razón probable:', refreshError.response?.status === 401
          ? 'Refresh token expirado o inválido'
          : 'Error de servidor o configuración')
        console.groupEnd()

        isRefreshing = false

        // Rechazar todas las peticiones en cola
        processQueue(refreshError as Error, null)

        // Limpiar estado de autenticación
        console.log('🚪 Cerrando sesión y redirigiendo a login...')
        const { useAuthStore } = await import('@/stores/auth.store')
        useAuthStore.getState().logout()

        // Redirigir a login usando history API (sin recarga completa)
        window.history.pushState({}, '', '/login')
        window.dispatchEvent(new PopStateEvent('popstate'))

        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  }
)

export default api
