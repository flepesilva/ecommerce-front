# Frontend Development Guide - E-Commerce React App

This guide provides everything you need to build the React frontend for the e-commerce backend.

## Table of Contents

1. [Project Setup](#project-setup)
2. [API Client Configuration](#api-client-configuration)
3. [Authentication Implementation](#authentication-implementation)
4. [State Management Strategy](#state-management-strategy)
5. [Page Structure & Components](#page-structure--components)
6. [Data Flow Examples](#data-flow-examples)
7. [Form Validation](#form-validation)
8. [Error Handling](#error-handling)
9. [Performance Considerations](#performance-considerations)

---

## Project Setup

### Initialize React Project

```bash
# Using Vite (Recommended)
npm create vite@latest app-ecommerce-frontend -- --template react
cd app-ecommerce-frontend

# Or using Create React App
npx create-react-app app-ecommerce-frontend
cd app-ecommerce-frontend
```

### Install Dependencies

```bash
# Core dependencies
npm install axios react-router-dom zustand
npm install -D tailwindcss postcss autoprefixer

# Optional but recommended
npm install react-hook-form zod @hookform/resolvers
npm install react-query  # or @tanstack/react-query
npm install jwt-decode
npm install date-fns
npm install swiper
npm install zustand  # State management
npm install clsx classnames  # Class merging utility
```

### Environment Configuration

Create `.env.local`:

```env
VITE_API_BASE_URL=http://localhost:3000/api
VITE_API_WEBPAY_URL=https://webpay.transbank.cl/webpay
```

For different environments:

```env
# .env.development
VITE_API_BASE_URL=http://localhost:3000/api

# .env.production
VITE_API_BASE_URL=https://api.yourdomain.com
```

---

## API Client Configuration

### Setup Axios Instance

Create `src/services/api.ts`:

```typescript
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // CRITICAL: Enable cookies for authentication
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // NOTE: Do NOT add Authorization headers
    // Tokens are sent via HTTP-only cookies automatically
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Token expired - try refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        await api.post('/auth/refresh');
        // Retry original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed - redirect to login
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

### API Service Modules

Create service files for each module:

**`src/services/auth.service.ts`:**

```typescript
import api from './api';

export const authService = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  register: async (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    passwordConfirm: string;
  }) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  logout: async () => {
    await api.post('/auth/logout');
  },

  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  refresh: async () => {
    const response = await api.post('/auth/refresh');
    return response.data;
  },

  requestPasswordReset: async (email: string) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  resetPassword: async (token: string, newPassword: string) => {
    const response = await api.post('/auth/reset-password', {
      token,
      newPassword,
    });
    return response.data;
  },
};
```

**`src/services/products.service.ts`:**

```typescript
import api from './api';

interface ProductFilters {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  skip?: number;
  take?: number;
}

export const productService = {
  getAll: async (filters: ProductFilters = {}) => {
    const response = await api.get('/products', { params: filters });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/products/${id}`);
    return response.data;
  },

  search: async (query: string) => {
    return productService.getAll({ search: query });
  },

  getByCategory: async (categoryId: string) => {
    return productService.getAll({ categoryId });
  },

  create: async (data: any) => {
    const response = await api.post('/products', data);
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await api.patch(`/products/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/products/${id}`);
  },
};
```

**`src/services/cart.service.ts`:**

```typescript
import api from './api';

export const cartService = {
  getCart: async () => {
    const response = await api.get('/cart');
    return response.data;
  },

  addItem: async (productId: string, quantity: number) => {
    const response = await api.post('/cart/items', {
      productId,
      quantity,
    });
    return response.data;
  },

  updateItem: async (itemId: string, quantity: number) => {
    const response = await api.patch(`/cart/items/${itemId}`, {
      quantity,
    });
    return response.data;
  },

  removeItem: async (itemId: string) => {
    await api.delete(`/cart/items/${itemId}`);
  },

  clearCart: async () => {
    await api.delete('/cart');
  },

  getTotal: async () => {
    const response = await api.get('/cart/total');
    return response.data;
  },
};
```

**`src/services/orders.service.ts`:**

```typescript
import api from './api';

export const orderService = {
  create: async (items: any[], shippingAddressId: string) => {
    const response = await api.post('/orders', {
      items,
      shippingAddressId,
    });
    return response.data;
  },

  getAll: async (skip = 0, take = 10) => {
    const response = await api.get('/orders', { params: { skip, take } });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
  },

  getStatus: async (id: string) => {
    const response = await api.get(`/orders/${id}/status`);
    return response.data;
  },

  initiatePayment: async (orderId: string) => {
    const response = await api.post(`/orders/${orderId}/payment`);
    return response.data;
  },

  confirmPayment: async (token_ws: string) => {
    const response = await api.post('/orders/confirm-payment', null, {
      params: { token_ws },
    });
    return response.data;
  },

  cancel: async (id: string) => {
    const response = await api.patch(`/orders/${id}/cancel`);
    return response.data;
  },

  downloadReceipt: async (id: string) => {
    const response = await api.get(`/orders/${id}/receipt`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
```

**`src/services/address.service.ts`:**

```typescript
import api from './api';

export const addressService = {
  getAll: async () => {
    const response = await api.get('/addresses');
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/addresses/${id}`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await api.post('/addresses', data);
    return response.data;
  },

  update: async (id: string, data: any) => {
    const response = await api.patch(`/addresses/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    await api.delete(`/addresses/${id}`);
  },

  setDefault: async (id: string) => {
    const response = await api.patch(`/addresses/${id}/default`);
    return response.data;
  },
};
```

---

## Authentication Implementation

### Setup Authentication Context

Create `src/store/authStore.ts` (using Zustand):

```typescript
import { create } from 'zustand';
import { authService } from '../services/auth.service';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'user';
  avatarUrl: string | null;
}

interface AuthStore {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  register: (data: any) => Promise<void>;
  logout: () => Promise<void>;
  fetchProfile: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.login(email, password);
      set({
        user: response,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Login failed',
        isLoading: false,
      });
      throw error;
    }
  },

  register: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authService.register(data);
      set({
        user: response,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Registration failed',
        isLoading: false,
      });
      throw error;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await authService.logout();
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Logout failed',
        isLoading: false,
      });
    }
  },

  fetchProfile: async () => {
    set({ isLoading: true });
    try {
      const user = await authService.getProfile();
      set({
        user,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
```

### Protected Routes Component

Create `src/components/ProtectedRoute.tsx`:

```typescript
import { useAuthStore } from '../store/authStore';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'user';
}

export const ProtectedRoute = ({
  children,
  requiredRole,
}: ProtectedRouteProps) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
```

### Initialize Auth on App Load

In `src/App.tsx`:

```typescript
import { useEffect } from 'react';
import { useAuthStore } from './store/authStore';

function App() {
  const fetchProfile = useAuthStore((state) => state.fetchProfile);

  useEffect(() => {
    // Try to restore auth on app load
    fetchProfile();
  }, [fetchProfile]);

  // ... rest of app
}
```

---

## State Management Strategy

### Using Zustand for Multiple Stores

**`src/store/cartStore.ts`:**

```typescript
import { create } from 'zustand';
import { cartService } from '../services/cart.service';

interface CartItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  mainImage: string;
  totalPrice: number;
}

interface CartStore {
  items: CartItem[];
  totalAmount: number;
  totalItems: number;
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchCart: () => Promise<void>;
  addItem: (productId: string, quantity: number) => Promise<void>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

export const useCartStore = create<CartStore>((set) => ({
  items: [],
  totalAmount: 0,
  totalItems: 0,
  isLoading: false,
  error: null,

  fetchCart: async () => {
    set({ isLoading: true });
    try {
      const cart = await cartService.getCart();
      set({
        items: cart.items,
        totalAmount: cart.totalAmount,
        totalItems: cart.totalItems,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch cart',
        isLoading: false,
      });
    }
  },

  addItem: async (productId, quantity) => {
    try {
      await cartService.addItem(productId, quantity);
      const store = useCartStore.getState();
      store.fetchCart();
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to add item',
      });
    }
  },

  updateItem: async (itemId, quantity) => {
    try {
      await cartService.updateItem(itemId, quantity);
      const store = useCartStore.getState();
      store.fetchCart();
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to update item',
      });
    }
  },

  removeItem: async (itemId) => {
    try {
      await cartService.removeItem(itemId);
      const store = useCartStore.getState();
      store.fetchCart();
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to remove item',
      });
    }
  },

  clearCart: async () => {
    try {
      await cartService.clearCart();
      set({ items: [], totalAmount: 0, totalItems: 0 });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to clear cart',
      });
    }
  },
}));
```

---

## Page Structure & Components

### Recommended Component Hierarchy

```
App/
├── Layout/
│   ├── Navbar
│   ├── Sidebar
│   └── Footer
├── Pages/
│   ├── Home/
│   │   ├── HeroSection
│   │   └── FeaturedProducts
│   ├── Products/
│   │   ├── ProductFilter
│   │   ├── ProductGrid
│   │   └── ProductCard
│   ├── ProductDetail/
│   │   ├── ImageGallery
│   │   └── ProductInfo
│   ├── Cart/
│   │   ├── CartItemList
│   │   └── CartSummary
│   ├── Checkout/
│   │   ├── ShippingForm
│   │   ├── OrderReview
│   │   └── PaymentButton
│   ├── Orders/
│   │   ├── OrderList
│   │   └── OrderDetail
│   ├── Account/
│   │   ├── Profile
│   │   ├── Addresses
│   │   └── Orders
│   ├── Login
│   ├── Register
│   └── NotFound
├── Components/
│   ├── ProductCard
│   ├── LoadingSpinner
│   ├── ErrorBoundary
│   └── ...
└── Services/
    ├── api.ts
    ├── auth.service.ts
    ├── products.service.ts
    ├── cart.service.ts
    └── orders.service.ts
```

### Example Component: ProductCard

```typescript
import { useState } from 'react';
import { useCartStore } from '../store/cartStore';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = async () => {
    try {
      await addItem(product.id, quantity);
      // Show success toast
    } catch (error) {
      // Show error toast
    }
  };

  return (
    <div className="border rounded-lg overflow-hidden hover:shadow-lg transition">
      <img
        src={product.mainImage}
        alt={product.name}
        className="w-full h-48 object-cover"
      />
      <div className="p-4">
        <h3 className="font-bold truncate">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-2">${product.price}</p>
        <p className="text-sm text-gray-500 mb-4">Stock: {product.stock}</p>

        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            max={product.stock}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value)))}
            className="border rounded px-2 py-1 w-16"
          />
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="flex-1 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
          >
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
};
```

---

## Data Flow Examples

### Login Flow

```
User Input (Email, Password)
    ↓
LoginPage Component
    ↓
useAuthStore.login()
    ↓
authService.login() [API Call]
    ↓
Backend: POST /auth/login
    ↓
Returns: { user, accessToken, refreshToken }
    ↓
Tokens stored in HTTP-only cookies (automatic)
    ↓
User state updated in Zustand
    ↓
Redirect to home page
```

### Add to Cart Flow

```
User clicks "Add to Cart" on ProductCard
    ↓
handleAddToCart() called
    ↓
useCartStore.addItem(productId, quantity)
    ↓
cartService.addItem() [API Call]
    ↓
Backend: POST /cart/items
    ↓
Returns: { id, cartId, productId, quantity, price }
    ↓
fetchCart() to update cart state
    ↓
Cart updated in Zustand
    ↓
Show success notification
```

### Order Checkout Flow

```
User clicks "Checkout"
    ↓
CheckoutPage Component
    ↓
Display Cart Items + Shipping Address Form
    ↓
User selects/creates shipping address
    ↓
User submits checkout
    ↓
orderService.create(items, shippingAddressId) [API Call]
    ↓
Backend: POST /orders
    ↓
Returns: { orderId, orderNumber, totalAmount, status: 'PENDING' }
    ↓
orderService.initiatePayment(orderId) [API Call]
    ↓
Backend: POST /orders/:id/payment
    ↓
Returns: { token, redirectUrl }
    ↓
Redirect to Webpay with token
    ↓
User completes payment in Webpay
    ↓
Webpay redirects back to app with token as query param
    ↓
Extract token_ws from URL query params
    ↓
orderService.confirmPayment(token_ws) [API Call]
    ↓
Backend: POST /orders/confirm-payment?token_ws=<token>
    ↓
Returns: { orderId, message, paymentStatus: 'AUTHORIZED', paymentData }
    ↓
Show success page
```

---

## Form Validation

### Using React Hook Form + Zod

Install dependencies:

```bash
npm install react-hook-form zod @hookform/resolvers
```

**`src/schemas/auth.schema.ts`:**

```typescript
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    firstName: z.string().min(1, 'First name required'),
    lastName: z.string().min(1, 'Last name required'),
    email: z.string().email('Invalid email'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain uppercase, lowercase, and number'
      ),
    passwordConfirm: z.string(),
  })
  .refine((data) => data.password === data.passwordConfirm, {
    message: 'Passwords do not match',
    path: ['passwordConfirm'],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
```

**`src/pages/LoginPage.tsx`:**

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '../schemas/auth.schema';
import { useAuthStore } from '../store/authStore';
import { useNavigate } from 'react-router-dom';

export const LoginPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const login = useAuthStore((state) => state.login);
  const navigate = useNavigate();

  const onSubmit = async (data: LoginInput) => {
    try {
      await login(data.email, data.password);
      navigate('/');
    } catch (error) {
      // Error handled by useAuthStore
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="max-w-md mx-auto">
      <div className="mb-4">
        <input
          {...register('email')}
          type="email"
          placeholder="Email"
          className="w-full border rounded px-3 py-2"
        />
        {errors.email && (
          <p className="text-red-500 text-sm">{errors.email.message}</p>
        )}
      </div>

      <div className="mb-4">
        <input
          {...register('password')}
          type="password"
          placeholder="Password"
          className="w-full border rounded px-3 py-2"
        />
        {errors.password && (
          <p className="text-red-500 text-sm">{errors.password.message}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-blue-600 text-white rounded py-2 hover:bg-blue-700 disabled:opacity-50"
      >
        {isSubmitting ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
};
```

---

## Error Handling

### Global Error Handler Hook

Create `src/hooks/useApiError.ts`:

```typescript
import { useCallback } from 'react';

export const useApiError = () => {
  const handleError = useCallback((error: any) => {
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      window.location.href = '/login';
      return 'Session expired. Please login again.';
    }

    if (error.response?.status === 403) {
      return 'You do not have permission to perform this action.';
    }

    if (error.response?.status === 404) {
      return 'Resource not found.';
    }

    if (error.response?.status === 409) {
      return 'This resource already exists.';
    }

    if (error.response?.status === 422) {
      return error.response.data.message || 'Invalid input provided.';
    }

    if (error.response?.status === 429) {
      return 'Too many requests. Please try again later.';
    }

    if (error.response?.data?.message) {
      // Could be array of messages
      if (Array.isArray(error.response.data.message)) {
        return error.response.data.message.join(', ');
      }
      return error.response.data.message;
    }

    return error.message || 'An unexpected error occurred.';
  }, []);

  return { handleError };
};
```

### Error Boundary Component

Create `src/components/ErrorBoundary.tsx`:

```typescript
import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-100 text-red-700 rounded">
          <h2 className="font-bold">Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 bg-red-700 text-white px-4 py-2 rounded"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
```

---

## Performance Considerations

### 1. Code Splitting with React.lazy

```typescript
import { lazy, Suspense } from 'react';

const ProductPage = lazy(() => import('./pages/ProductPage'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));

function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      {/* Route to ProductPage */}
    </Suspense>
  );
}
```

### 2. Image Optimization

```typescript
// Use next-gen image formats from S3
<img
  src={product.mainImage}
  alt={product.name}
  loading="lazy"
  className="w-full h-48 object-cover"
/>
```

### 3. Pagination for Large Lists

```typescript
const [page, setPage] = useState(1);
const itemsPerPage = 20;

const { data } = await productService.getAll({
  skip: (page - 1) * itemsPerPage,
  take: itemsPerPage,
});
```

### 4. Debounced Search

```typescript
import { useMemo } from 'react';

export const SearchProducts = () => {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  const results = useMemo(() => {
    return productService.search(debouncedSearch);
  }, [debouncedSearch]);
};
```

### 5. Memoization

```typescript
import { memo } from 'react';

export const ProductCard = memo(({ product }: ProductCardProps) => {
  return (
    // Component content
  );
});
```

---

## Development Workflow

### 1. Setup

```bash
npm install
npm run dev
# Opens at http://localhost:5173
```

### 2. API Testing

Use the Swagger UI for API testing:

```
http://localhost:3000/api/docs
```

Or use Postman/Thunder Client to test endpoints.

### 3. Environment Variables

```bash
cp .env.example .env.local
# Update with your backend URL
```

### 4. Build for Production

```bash
npm run build
npm run preview  # Test production build locally
```

---

## Common Integration Patterns

### Fetching Products with Filters

```typescript
const [filters, setFilters] = useState({
  search: '',
  categoryId: '',
  minPrice: 0,
  maxPrice: 10000,
  skip: 0,
  take: 20,
});

const { data: products } = useQuery(
  ['products', filters],
  () => productService.getAll(filters),
  { staleTime: 5 * 60 * 1000 } // 5 minutes
);
```

### Uploading Avatar

```typescript
const handleAvatarUpload = async (file: File) => {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await api.patch(`/users/${userId}/avatar`, formData);
    // Update user avatar in state
  } catch (error) {
    // Handle error
  }
};
```

### Handling Payment Redirect

```typescript
useEffect(() => {
  const urlParams = new URLSearchParams(window.location.search);
  const token = urlParams.get('token_ws');

  if (token) {
    orderService.confirmPayment(token).then(() => {
      navigate('/orders');
    });
  }
}, []);
```

---

## Troubleshooting

### CORS Errors

If you get CORS errors, make sure:
1. Backend has `FRONTEND_URL` set to `http://localhost:5173`
2. Axios is configured with `withCredentials: true`
3. Backend is running on `http://localhost:3000`

### 401 Unauthorized

Usually means:
1. Token expired - handled by refresh interceptor
2. User not authenticated - redirect to login
3. Invalid token - clear cookies and redirect to login

### 409 Conflict

Usually means:
1. Email already exists
2. Product SKU already exists
3. Category name already exists

---

## Next Steps

1. Set up the project structure above
2. Configure the API client with proper interceptors
3. Build the authentication system
4. Create the product listing page
5. Implement the shopping cart
6. Build the checkout flow with payment integration
7. Create the order management pages
8. Add admin features if needed

---

**Happy coding! 🚀**

For more details, check the full API documentation at `/docs/API_DOCUMENTATION.md`
