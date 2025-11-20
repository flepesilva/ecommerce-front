import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { adminService, GetUsersParams } from '@/services/admin'
import { UpdateUserRequest } from '@/types'
import { useToast } from './useToast'

export function useUsers(params?: GetUsersParams) {
  return useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => adminService.getUsers(params),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) =>
      adminService.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success('Usuario actualizado exitosamente')
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Error al actualizar el usuario'
      toast.error(Array.isArray(message) ? message[0] : message)
    },
  })
}

export function useToggleUserStatus() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: (id: string) => adminService.toggleUserStatus(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success('Estado del usuario actualizado')
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Error al actualizar el estado'
      toast.error(Array.isArray(message) ? message[0] : message)
    },
  })
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['admin-dashboard-stats'],
    queryFn: () => adminService.getDashboardStats(),
  })
}
