// User Types
export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  role: 'admin' | 'user'
  avatarUrl: string | null
  isActive: boolean
  isOAuthUser: boolean
  createdAt: string
  updatedAt: string
}

// Product Types
export interface Product {
  id: string
  name: string
  description: string
  sku: string
  price: number
  stock: number
  slug: string
  mainImage: string
  images: string[]
  active: boolean
  categories: Category[]
  createdAt: string
  updatedAt: string
}

// Category Types
export interface Category {
  id: string
  name: string
  description: string
  active: boolean
  createdAt: string
  updatedAt: string
}

// Cart Types
export interface CartItem {
  id: string
  cartId: string
  productId: string
  quantity: number
  price: number
  product?: Product
  createdAt: string
  updatedAt: string
}

export interface Cart {
  id: string
  userId: string
  items: CartItem[]
  createdAt: string
  updatedAt: string
}

// Address Types
export interface Address {
  id: string
  userId: string
  streetAddress: string
  city: string
  country: string
  state?: string
  postalCode?: string
  apartmentNumber?: string
  addressType: 'HOME' | 'WORK'
  phone?: string
  instructions?: string
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

// Order Types
export interface OrderItem {
  id: string
  orderId: string
  productId: string
  quantity: number
  price: number
  createdAt: string
  updatedAt: string
}

export interface Order {
  id: string
  userId: string
  orderNumber: string
  buyOrder: string
  totalAmount: number
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED'
  paymentStatus: 'PENDING' | 'AUTHORIZED' | 'REJECTED'
  paymentProvider: string
  paymentData?: Record<string, unknown>
  token?: string
  shippingAddressId?: string
  shippingStreetAddress: string
  shippingCity: string
  shippingCountry: string
  shippingState?: string
  shippingPostalCode?: string
  shippingApartmentNumber?: string
  items: OrderItem[]
  createdAt: string
  updatedAt: string
  paidAt?: string
  cancelledAt?: string
}

// API Response Types
export interface ApiErrorResponse {
  statusCode: number
  message: string | string[]
  error: string
  timestamp: string
  path: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  skip: number
  take: number
}

// Auth Types
export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  passwordConfirm: string
}

export interface RefreshTokenResponse {
  accessToken: string
}
