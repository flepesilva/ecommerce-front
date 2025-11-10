import { create } from 'zustand'
import { CartItem } from '@/types'
import { cartService, AddToCartRequest } from '@/services/cart'

interface CartStore {
  cart: CartItem[] | null
  isLoading: boolean
  error: string | null

  getCart: () => Promise<void>
  addItem: (request: AddToCartRequest) => Promise<void>
  updateItem: (itemId: string, quantity: number) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
  clearCart: () => Promise<void>
  setError: (error: string | null) => void
}

export const useCartStore = create<CartStore>((set, get) => ({
  cart: null,
  isLoading: false,
  error: null,

  getCart: async () => {
    try {
      set({ isLoading: true, error: null })
      const cart = await cartService.getCart()
      set({ cart: cart.items, isLoading: false })
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Error al cargar el carrito'
      set({
        error: Array.isArray(errorMessage) ? errorMessage[0] : errorMessage,
        isLoading: false,
      })
    }
  },

  addItem: async (request: AddToCartRequest) => {
    try {
      set({ isLoading: true, error: null })
      await cartService.addItem(request)
      await get().getCart()
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Error al agregar al carrito'
      set({
        error: Array.isArray(errorMessage) ? errorMessage[0] : errorMessage,
        isLoading: false,
      })
      throw error
    }
  },

  updateItem: async (itemId: string, quantity: number) => {
    try {
      set({ isLoading: true, error: null })
      await cartService.updateItem(itemId, { quantity })
      await get().getCart()
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Error al actualizar el carrito'
      set({
        error: Array.isArray(errorMessage) ? errorMessage[0] : errorMessage,
        isLoading: false,
      })
      throw error
    }
  },

  removeItem: async (itemId: string) => {
    try {
      set({ isLoading: true, error: null })
      await cartService.removeItem(itemId)
      await get().getCart()
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Error al eliminar del carrito'
      set({
        error: Array.isArray(errorMessage) ? errorMessage[0] : errorMessage,
        isLoading: false,
      })
      throw error
    }
  },

  clearCart: async () => {
    try {
      set({ isLoading: true, error: null })
      await cartService.clearCart()
      set({ cart: null, isLoading: false })
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || 'Error al limpiar el carrito'
      set({
        error: Array.isArray(errorMessage) ? errorMessage[0] : errorMessage,
        isLoading: false,
      })
      throw error
    }
  },

  setError: (error: string | null) => set({ error }),
}))
