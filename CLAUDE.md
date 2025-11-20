# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a React + TypeScript e-commerce frontend that connects to a NestJS backend API. The application uses Vite as the build tool and implements a complete shopping experience with authentication, product catalog, cart management, and payment processing via Webpay Plus.

## Development Commands

```bash
# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev

# Build for production (compiles TypeScript + Vite build)
npm run build

# Preview production build
npm run preview

# Lint TypeScript/TSX files
npm run lint
```

## Environment Configuration

The application requires a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:3000
```

**Important**: The backend must be running on `http://localhost:3000` for local development. The backend endpoints do not use the `/api` prefix.

## Architecture Overview

### Authentication Architecture

The application uses **HTTP-only cookie-based JWT authentication**:

- **Tokens are managed entirely by the backend** in HTTP-only cookies (not localStorage)
- All API requests automatically include credentials via `withCredentials: true` in Axios
- An Axios response interceptor in `src/services/api.ts` handles automatic token refresh on 401 errors
- The refresh flow uses a queue system to prevent multiple concurrent refresh requests
- On refresh failure, users are redirected to `/login`

**Key Implementation Details**:
- Auth state is persisted in localStorage via Zustand's persist middleware (`src/stores/auth.store.ts`)
- On app initialization, if `isAuthenticated` is true, the app calls `getProfile()` to verify the session is still valid
- The `ProtectedRoute` component is available but **currently not used** - all routes are public in `App.tsx`

### State Management Strategy

The application uses a **hybrid state management approach**:

1. **Zustand Stores** (in `src/stores/`) for:
   - Authentication state (`auth.store.ts`)
   - Shopping cart state (`cart.store.ts`)
   - Toast notifications (`toast.store.ts`)

2. **TanStack Query** for:
   - Server data synchronization (products, orders, addresses)
   - Automatic caching and refetching
   - Configured in `src/lib/queryClient.ts` with 5-minute stale time

**When to use which**:
- Use Zustand for client-side UI state and cross-cutting concerns
- Use TanStack Query for all server data fetching and mutations

### API Integration Pattern

All API services follow a consistent pattern in `src/services/`:

1. Import the configured `api` instance from `src/services/api.ts`
2. Make requests using `api.get()`, `api.post()`, etc.
3. Extract `response.data` and return it
4. Let errors bubble up - they're handled by:
   - The Axios interceptor for 401s
   - TanStack Query for query errors
   - Toast notifications in components

**Critical**: Always use the `api` instance from `src/services/api.ts`, never create new Axios instances, as it includes the refresh token interceptor and credential configuration.

### Component Organization

```
src/components/
├── ui/              # Base UI components (Toast)
├── layout/          # Layout components (Navbar, Footer, Layout wrapper)
├── features/        # Feature-specific components organized by domain
│   ├── auth/        # Login/Register forms
│   ├── checkout/    # Address management, checkout flow
│   └── products/    # Product cards, filters, gallery
├── ErrorBoundary.tsx
└── ProtectedRoute.tsx
```

**Component Guidelines**:
- Feature components should be placed in appropriate subdirectories under `features/`
- Shared UI components go in `ui/`
- Layout components should not contain business logic
- Use the `@/` alias for imports (configured in `vite.config.ts`)

### Routing Structure

Routes are defined in `src/App.tsx` using React Router v6:

- `/` - Home page
- `/login`, `/register` - Authentication pages
- `/products` - Product catalog with filters
- `/products/:id` - Product detail page
- `/cart` - Shopping cart
- `/checkout` - Checkout flow
- `/orders/confirm-payment` - Payment confirmation (Webpay callback)
- `/orders/:id` - Order details
- `/profile` - User profile

**Note**: The app uses `<Layout>` wrapper for all routes, which provides Navbar and Footer.

### Form Validation Pattern

Forms use React Hook Form + Zod for validation:

```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const schema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Mínimo 6 caracteres'),
})

const { register, handleSubmit, formState: { errors } } = useForm({
  resolver: zodResolver(schema)
})
```

Validation schemas are defined inline in components or can be extracted to `src/lib/validations.ts` if reused.

## Key Technical Patterns

### Error Handling

The backend returns standardized error responses:

```typescript
interface ApiErrorResponse {
  statusCode: number
  message: string | string[]  // Can be array for validation errors
  error: string
  timestamp: string
  path: string
}
```

**Error handling pattern**:
1. Axios interceptor handles 401 (automatic token refresh)
2. Component-level try/catch for other errors
3. Display errors using the toast system: `useToast().showToast('message', 'error')`
4. Always check if `error.response?.data?.message` is an array and take the first element if needed

### Toast Notification System

Global toast notifications are managed via `src/stores/toast.store.ts`:

```typescript
import { useToastStore } from '@/stores/toast.store'

const { showToast } = useToastStore()
showToast('Operation successful', 'success')
showToast('Something went wrong', 'error')
```

The `<ToastContainer />` component in `App.tsx` renders all toasts.

### Debouncing Pattern

For search inputs and filter changes, use the debounce utility from `src/lib/debounce.ts` to avoid excessive API calls.

## Backend Integration Notes

The application connects to a NestJS backend with these key characteristics:

1. **Base URL**: `http://localhost:3000` (configurable via `VITE_API_BASE_URL`)
2. **Authentication**: JWT tokens in HTTP-only cookies, automatically sent with each request
3. **CORS**: Backend must have `http://localhost:5173` in allowed origins
4. **Endpoints**: See `docs/README.md` for complete API documentation

### Payment Flow (Webpay Plus)

The payment flow follows this sequence:

1. User creates order via `POST /orders` → receives `orderId`
2. Frontend calls `POST /orders/:id/payment` → receives Webpay redirect URL and token
3. User is redirected to Webpay
4. After payment, Webpay redirects back to `/orders/confirm-payment?token_ws=XXX`
5. Frontend calls `POST /orders/confirm-payment?token_ws=XXX` to verify payment
6. Display confirmation to user

**Important**: The `token_ws` query parameter from Webpay must be passed exactly as received.

## TypeScript Patterns

All types are centralized in `src/types/index.ts`. Key conventions:

- Entity types match backend DTOs exactly (User, Product, Order, etc.)
- Request/Response types are suffixed appropriately (e.g., `LoginRequest`)
- Use interfaces for object shapes, not type aliases
- All API responses should be properly typed

## Common Development Tasks

### Adding a New Page

1. Create page component in `src/pages/NewPage.tsx`
2. Add route in `src/App.tsx` inside the `<Routes>` component
3. Wrap with `<ProtectedRoute>` if authentication is required
4. Add navigation link in `src/components/layout/Navbar.tsx` if needed

### Adding a New API Service

1. Create service file in `src/services/newService.ts`
2. Import the `api` instance from `src/services/api.ts`
3. Export service functions that return `response.data`
4. Import and use in components with TanStack Query hooks

### Adding a New Feature Module

1. Create feature directory under `src/components/features/featureName/`
2. Add feature-specific components
3. Create corresponding service in `src/services/` if needed
4. Create Zustand store in `src/stores/` if complex local state is needed
5. Add pages in `src/pages/` and routes in `src/App.tsx`

## Path Alias Configuration

The project uses `@/` as an alias for the `src/` directory:

```typescript
import { User } from '@/types'
import { api } from '@/services/api'
```

This is configured in `vite.config.ts` and `tsconfig.json`.

## Important Implementation Notes

1. **Cookie-based Auth**: Never manually set Authorization headers - cookies are handled automatically
2. **CORS Requirement**: Backend must allow credentials and specify `http://localhost:5173` origin
3. **Development URLs**: Always use `http://localhost:XXXX`, not `127.0.0.1`, to avoid cookie issues
4. **Route Protection**: While `ProtectedRoute` component exists, it's not currently enforced - add protection as needed
5. **TypeScript Strict Mode**: The project uses TypeScript strict mode - ensure all types are properly defined
6. **React 18**: Uses React 18 features - avoid deprecated patterns like legacy context API

## Troubleshooting

### CORS Errors
- Verify backend is running on `http://localhost:3000`
- Check `VITE_API_BASE_URL` in `.env`
- Ensure backend CORS config includes `http://localhost:5173`

### Authentication Issues
- Check browser Network tab for cookie presence
- Verify `withCredentials: true` is set in API client
- Ensure both frontend and backend use `localhost` (not `127.0.0.1`)

### TypeScript Errors
- Run `npm run build` to see all TypeScript errors
- Check that types in `src/types/index.ts` match backend DTOs
- Verify import paths use `@/` alias correctly
