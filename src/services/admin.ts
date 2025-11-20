import api from './api'
import { AdminUser, PaginatedUsers, UpdateUserRequest, DashboardStats, AdminOrdersQueryParams, PaginatedOrders } from '@/types'

export interface GetUsersParams {
  search?: string
  role?: 'admin' | 'user'
  isActive?: boolean
  page?: number
  limit?: number
}

export const adminService = {
  // Users management
  getUsers: async (params?: GetUsersParams): Promise<PaginatedUsers> => {
    console.log('🔍 Fetching users with params:', params)
    const { data } = await api.get<AdminUser[] | PaginatedUsers>('/users', {
      params,
    })
    console.log('✅ Users fetched:', data)
    
    // Check if backend returns array or paginated object
    if (Array.isArray(data)) {
      // Backend returns simple array, convert to expected format
      return {
        data: data,
        total: data.length,
        page: params?.page || 1,
        limit: params?.limit || 20,
        totalPages: 1,
      }
    }
    
    return data
  },

  updateUser: async (id: string, userData: UpdateUserRequest): Promise<AdminUser> => {
    const { data } = await api.patch<AdminUser>(`/users/${id}`, userData)
    return data
  },

  toggleUserStatus: async (id: string): Promise<AdminUser> => {
    const { data } = await api.patch<AdminUser>(`/users/${id}/status`)
    return data
  },

  // Dashboard statistics
  getDashboardStats: async (): Promise<DashboardStats> => {
    const { data } = await api.get<DashboardStats>('/admin/dashboard/stats')
    return data
  },

  // Orders management
  getOrders: async (params?: AdminOrdersQueryParams): Promise<PaginatedOrders> => {
    const { data } = await api.get<PaginatedOrders>('/admin/orders', {
      params,
    })
    return data
  },
}
