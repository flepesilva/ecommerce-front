import api from './api'
import { Cart, CartItem } from '@/types'

export interface AddToCartRequest {
  productId: string
  quantity: number
}

export interface UpdateCartItemRequest {
  quantity: number
}

export const cartService = {
  getCart: async (): Promise<Cart> => {
    const { data } = await api.get<Cart>('/cart')
    return data
  },

  addItem: async (request: AddToCartRequest): Promise<CartItem> => {
    const { data } = await api.post<CartItem>('/cart/items', request)
    return data
  },

  updateItem: async (itemId: string, request: UpdateCartItemRequest): Promise<CartItem> => {
    const { data } = await api.patch<CartItem>(`/cart/items/${itemId}`, request)
    return data
  },

  removeItem: async (itemId: string): Promise<void> => {
    await api.delete(`/cart/items/${itemId}`)
  },

  clearCart: async (): Promise<void> => {
    await api.delete('/cart')
  },

  getCartTotal: async (): Promise<{ total: number }> => {
    const { data } = await api.get<{ total: number }>('/cart/total')
    return data
  },
}
