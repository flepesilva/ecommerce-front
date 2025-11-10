import api from './api'
import { User, LoginRequest, RegisterRequest } from '@/types'

export const authService = {
  login: async (credentials: LoginRequest): Promise<User> => {
    const { data } = await api.post<User>('/auth/login', credentials)
    return data
  },

  register: async (userData: RegisterRequest): Promise<User> => {
    const { data } = await api.post<User>('/auth/register', userData)
    return data
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout')
  },

  getProfile: async (): Promise<User> => {
    const { data } = await api.get<User>('/auth/profile')
    return data
  },

  refreshToken: async (): Promise<void> => {
    await api.post('/auth/refresh')
  },
}
