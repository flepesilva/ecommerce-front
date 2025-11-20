import { useMutation, useQueryClient } from '@tanstack/react-query'
import { productService } from '@/services/products'
import { CreateCategoryRequest, UpdateCategoryRequest } from '@/types'
import { useToast } from './useToast'

export function useCreateCategory() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: (data: CreateCategoryRequest) => productService.createCategory(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast.success('Categoría creada exitosamente')
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Error al crear la categoría'
      toast.error(Array.isArray(message) ? message[0] : message)
    },
  })
}

export function useUpdateCategory() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateCategoryRequest }) =>
      productService.updateCategory(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      queryClient.invalidateQueries({ queryKey: ['category', variables.id] })
      toast.success('Categoría actualizada exitosamente')
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Error al actualizar la categoría'
      toast.error(Array.isArray(message) ? message[0] : message)
    },
  })
}

export function useDeleteCategory() {
  const queryClient = useQueryClient()
  const toast = useToast()

  return useMutation({
    mutationFn: (id: string) => productService.deleteCategory(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] })
      toast.success('Categoría eliminada exitosamente')
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || 'Error al eliminar la categoría'
      toast.error(Array.isArray(message) ? message[0] : message)
    },
  })
}
