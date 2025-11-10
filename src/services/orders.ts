import api from './api'
import { Order, PaginatedResponse } from '@/types'

export interface CreateOrderRequest {
  shippingAddressId: string
  items?: Array<{
    productId: string
    quantity: number
  }>
}

export interface CreateOrderResponse {
  id: string
  orderNumber: string
  totalAmount: number
  status: string
}

export interface InitiatePaymentResponse {
  token: string
  redirectUrl: string
  orderId?: string
}

export interface ConfirmPaymentRequest {
  token_ws: string
}

export const orderService = {
  createOrder: async (request: CreateOrderRequest): Promise<CreateOrderResponse> => {
    const { data } = await api.post<CreateOrderResponse>('/orders', request)
    return data
  },

  getOrders: async (skip = 0, take = 10): Promise<PaginatedResponse<Order>> => {
    const { data } = await api.get<PaginatedResponse<Order>>('/orders', {
      params: { skip, take },
    })
    return data
  },

  getOrder: async (id: string): Promise<Order> => {
    const { data } = await api.get<Order>(`/orders/${id}`)
    return data
  },

  getOrderStatus: async (id: string): Promise<{ status: string; paymentStatus: string }> => {
    const { data } = await api.get<{ status: string; paymentStatus: string }>(
      `/orders/${id}/status`
    )
    return data
  },

  initiatePayment: async (orderId: string): Promise<InitiatePaymentResponse> => {
    const { data } = await api.post<InitiatePaymentResponse>(
      `/orders/${orderId}/payment`
    )
    return data
  },

  confirmPayment: async (token_ws: string): Promise<Order> => {
    const { data } = await api.post<Order>('/orders/confirm-payment', {}, {
      params: { token_ws },
    })
    return data
  },

  cancelOrder: async (id: string): Promise<Order> => {
    const { data } = await api.patch<Order>(`/orders/${id}/cancel`)
    return data
  },

  getReceipt: async (id: string): Promise<Blob> => {
    const { data } = await api.get<Blob>(`/orders/${id}/receipt`, {
      responseType: 'blob',
    })
    return data
  },
}
