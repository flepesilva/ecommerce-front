import api from './api'
import { Product, Category, PaginatedResponse } from '@/types'

export interface GetProductsParams {
  search?: string
  categoryId?: string
  minPrice?: number
  maxPrice?: number
  inStock?: boolean
  skip?: number
  take?: number
}

export const productService = {
  getProducts: async (params?: GetProductsParams): Promise<PaginatedResponse<Product>> => {
    const { data } = await api.get<PaginatedResponse<Product>>('/products', {
      params,
    })
    return data
  },

  getProduct: async (id: string): Promise<Product> => {
    const { data } = await api.get<Product>(`/products/${id}`)
    return data
  },

  getCategories: async (): Promise<Category[]> => {
    const { data } = await api.get<Category[]>('/categories')
    return data
  },

  getCategory: async (id: string): Promise<Category> => {
    const { data } = await api.get<Category>(`/categories/${id}`)
    return data
  },
}
