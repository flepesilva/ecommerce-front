import api from './api'
import { User } from '@/types'

export interface UpdateUserRequest {
  firstName?: string
  lastName?: string
  email?: string
}

export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
  newPasswordConfirm: string
}

export const userService = {
  updateProfile: async (request: UpdateUserRequest): Promise<User> => {
    const { data } = await api.patch<User>('/users/me', request)
    return data
  },

  changePassword: async (request: ChangePasswordRequest): Promise<void> => {
    await api.post('/auth/change-password', request)
  },

  uploadAvatar: async (userId: string, file: File): Promise<User> => {
    const formData = new FormData()
    formData.append('file', file)

    const { data } = await api.patch<User>(`/users/${userId}/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return data
  },
}
