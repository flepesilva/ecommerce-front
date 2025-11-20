import api from './api'
import {
  Product,
  Category,
  PaginatedResponse,
  SearchProductsResponse,
  CreateProductRequest,
  UpdateProductRequest,
  CreateCategoryRequest,
  UpdateCategoryRequest
} from '@/types'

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

  searchProducts: async (query: string, page: number = 1, limit: number = 20): Promise<SearchProductsResponse> => {
    const { data } = await api.get<SearchProductsResponse>('/products/search', {
      params: { query, page, limit },
    })
    return data
  },

  // Admin functions
  createProduct: async (productData: CreateProductRequest): Promise<Product> => {
    console.log('🚀 Creating product with data:', productData)
    
    const formData = new FormData()
    
    formData.append('name', productData.name)
    formData.append('description', productData.description)
    formData.append('sku', productData.sku)
    formData.append('price', productData.price.toString())
    formData.append('stock', productData.stock.toString())
    formData.append('active', productData.active.toString())
    
    // Handle categoryIds as array indices for form-data
    productData.categoryIds.forEach((id, index) => {
      formData.append(`categoryIds[${index}]`, id)
    })
    
    // Handle files
    if (productData.mainImage) {
      formData.append('mainImage', productData.mainImage)
      console.log('✅ Main image added:', productData.mainImage.name)
    }
    
    if (productData.images && productData.images.length > 0) {
      productData.images.forEach((file) => {
        formData.append('images', file)
      })
      console.log('✅ Additional images added:', productData.images.length)
    }
    
    console.log('📤 Sending FormData to /products')
    const { data } = await api.post<Product>('/products', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    console.log('✅ Product created successfully:', data)
    return data
  },

  updateProduct: async (id: string, productData: UpdateProductRequest): Promise<Product> => {
    const { data } = await api.patch<Product>(`/products/${id}`, productData)
    return data
  },

  deleteProduct: async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`)
  },

  uploadProductImages: async (id: string, files: File[]): Promise<Product> => {
    const formData = new FormData()
    files.forEach((file) => {
      formData.append('images', file)
    })
    const { data } = await api.patch<Product>(`/products/${id}/images`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return data
  },

  deleteProductImage: async (id: string, imageUrl: string): Promise<Product> => {
    const { data } = await api.delete<Product>(`/products/${id}/images`, {
      data: { imageUrl },
    })
    return data
  },

  // Category admin functions
  createCategory: async (categoryData: CreateCategoryRequest): Promise<Category> => {
    const { data } = await api.post<Category>('/categories', categoryData)
    return data
  },

  updateCategory: async (id: string, categoryData: UpdateCategoryRequest): Promise<Category> => {
    const { data } = await api.patch<Category>(`/categories/${id}`, categoryData)
    return data
  },

  deleteCategory: async (id: string): Promise<void> => {
    await api.delete(`/categories/${id}`)
  },
}
