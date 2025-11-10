import axios, { AxiosInstance, AxiosError } from 'axios'
import { ApiErrorResponse } from '@/types'

const baseURL = (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:3000/api'

const api: AxiosInstance = axios.create({
  baseURL,
  withCredentials: true,
})

let isRefreshing = false
let failedQueue: ((token: string) => void)[] = []

const processQueue = (token: string) => {
  failedQueue.forEach(callback => callback(token))
  failedQueue = []
}

// Response interceptor para manejar refresh token automático
api.interceptors.response.use(
  response => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalRequest = error.config as any

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise(resolve => {
          failedQueue.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`
            resolve(api(originalRequest))
          })
        })
      }

      originalRequest._retry = true
      isRefreshing = true

      try {
        await axios.post(`${baseURL}/auth/refresh`, {}, {
          withCredentials: true,
        })

        // El backend maneja los tokens en cookies, así que no necesitamos hacer nada especial
        isRefreshing = false
        processQueue('')
        return api(originalRequest)
      } catch (err) {
        isRefreshing = false
        // Redirigir a login si el refresh falla
        window.location.href = '/login'
        return Promise.reject(err)
      }
    }

    return Promise.reject(error)
  }
)

export default api
