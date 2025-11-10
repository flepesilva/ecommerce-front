import api from './api'
import { Address } from '@/types'

export interface CreateAddressRequest {
  streetAddress: string
  city: string
  country: string
  state?: string
  postalCode?: string
  apartmentNumber?: string
  addressType: 'HOME' | 'WORK'
  phone?: string
  instructions?: string
}

export interface UpdateAddressRequest extends Partial<CreateAddressRequest> {}

export const addressService = {
  getAddresses: async (): Promise<Address[]> => {
    const { data } = await api.get<Address[]>('/addresses')
    return data
  },

  getAddress: async (id: string): Promise<Address> => {
    const { data } = await api.get<Address>(`/addresses/${id}`)
    return data
  },

  createAddress: async (request: CreateAddressRequest): Promise<Address> => {
    const { data } = await api.post<Address>('/addresses', request)
    return data
  },

  updateAddress: async (id: string, request: UpdateAddressRequest): Promise<Address> => {
    const { data } = await api.patch<Address>(`/addresses/${id}`, request)
    return data
  },

  deleteAddress: async (id: string): Promise<void> => {
    await api.delete(`/addresses/${id}`)
  },

  setDefaultAddress: async (id: string): Promise<Address> => {
    const { data } = await api.patch<Address>(`/addresses/${id}/default`)
    return data
  },
}
