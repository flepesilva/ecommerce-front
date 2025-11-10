# E-Commerce Frontend

Frontend React + TypeScript para el sistema e-commerce con backend NestJS.

## Tech Stack

- **React 18** con TypeScript
- **Vite** como build tool
- **React Router v6** para routing
- **Zustand** para state management
- **TanStack Query (React Query)** para sincronización de servidor
- **Axios** como HTTP client con interceptores
- **React Hook Form + Zod** para formularios y validación
- **Tailwind CSS** para estilos
- **date-fns** para manejo de fechas

## Instalación

```bash
# Instalar dependencias
npm install

# Crear archivo .env (copiar de .env.example)
cp .env.example .env
```

## Variables de Entorno

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

## Desarrollo

```bash
# Iniciar servidor de desarrollo
npm run dev

# La aplicación estará disponible en http://localhost:5173
```

## Build

```bash
# Compilar TypeScript y crear build de producción
npm run build

# Preview del build de producción
npm run preview
```

## Estructura del Proyecto

```
src/
├── components/
│   ├── ui/                 # Componentes base (Toast, etc)
│   ├── layout/             # Layout components (Navbar, Footer)
│   ├── features/           # Componentes por feature (Auth, Products, Checkout)
│   ├── ErrorBoundary.tsx   # Error boundary para errores críticos
│   └── ProtectedRoute.tsx  # Wrapper para rutas protegidas
├── pages/                  # Páginas/vistas principales
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── ProductsPage.tsx
│   ├── ProductDetailPage.tsx
│   ├── CartPage.tsx
│   ├── CheckoutPage.tsx
│   ├── PaymentConfirmationPage.tsx
│   └── ProfilePage.tsx
├── services/               # API client y servicios
│   ├── api.ts             # Configuración Axios con interceptores
│   ├── auth.ts
│   ├── products.ts
│   ├── cart.ts
│   ├── orders.ts
│   ├── addresses.ts
│   └── users.ts
├── stores/                 # Zustand stores
│   ├── auth.store.ts
│   ├── cart.store.ts
│   └── toast.store.ts
├── hooks/                  # Custom hooks
│   ├── useAuth.ts
│   ├── useProducts.ts
│   ├── useToast.ts
├── lib/                    # Utilidades
│   ├── utils.ts
│   ├── debounce.ts
│   ├── validations.ts
│   └── queryClient.ts
├── types/                  # TypeScript types e interfaces
│   └── index.ts
├── App.tsx
└── main.tsx
```

## Características Implementadas

### Autenticación
- ✅ Login/Registro de usuarios
- ✅ JWT en HTTP-only cookies (automático)
- ✅ Refresh token automático en 401
- ✅ Protected routes
- ✅ Persistencia de sesión

### Catálogo
- ✅ Listado de productos con paginación
- ✅ Filtros: búsqueda, categoría, rango de precios, stock
- ✅ Vista detallada de producto
- ✅ Galería de imágenes

### Carrito
- ✅ Agregar/remover productos
- ✅ Actualizar cantidades
- ✅ Resumen de carrito con totales

### Checkout
- ✅ Gestión de direcciones (CRUD)
- ✅ Checkout multi-paso
- ✅ Integración Webpay Plus
- ✅ Confirmación de pago

### Usuario
- ✅ Perfil de usuario
- ✅ Edición de datos personales
- ✅ Cambio de contraseña
- ✅ Subida de avatar
- ✅ Historial de órdenes

### UI/UX
- ✅ Notificaciones Toast globales
- ✅ Error boundary
- ✅ Loading states
- ✅ Validación de formularios
- ✅ Responsive design
- ✅ Navbar y Footer

## API Configuration

El frontend está configurado para conectarse a:
- **Base URL**: `http://localhost:3000/api`
- **Credenciales**: Habilitadas (HTTP-only cookies)
- **CORS**: Configurado para `http://localhost:5173`

## Manejo de Errores

- Interceptor automático para refresh token en 401
- Manejo global de errores con toast notifications
- Error boundary para errores críticos
- Mensajes de error amigables al usuario

## Autenticación JWT

La API maneja los tokens en **HTTP-only cookies** automáticamente:
1. Usuario inicia sesión → backend genera tokens
2. Tokens guardados en cookies (automático)
3. Cada request envía cookies automáticamente
4. Si access token expira → interceptor llama refresh automáticamente
5. Nuevo access token en cookie → reintenta request original

**Nota**: No necesitas configurar Authorization headers manualmente.

## Performance

- Lazy loading de rutas
- Caching con TanStack Query
- Debouncing en búsquedas
- Memoización de componentes
- Optimistic updates en mutaciones

## Estado Global

### Zustand Stores
- **Auth Store**: Usuario, autenticación, login/logout
- **Cart Store**: Carrito de compras, operaciones de carrito
- **Toast Store**: Notificaciones globales

### TanStack Query
Usado para:
- Productos y categorías
- Órdenes y direcciones
- Cache automático y refetch

## Desarrollo

### Agregar nueva página
1. Crear componente en `pages/`
2. Crear ruta en `App.tsx`
3. Usar `ProtectedRoute` si es necesario

### Agregar nueva feature
1. Crear servicio en `services/`
2. Crear store/hooks si es necesario
3. Crear componentes en `components/features/`
4. Crear página y ruta en `App.tsx`

### Validación de formularios
Usar `React Hook Form + Zod`:
```typescript
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

const { register, formState: { errors } } = useForm({
  resolver: zodResolver(schema)
})
```

## Troubleshooting

### CORS errors
- Verificar que el backend esté corriendo en `http://localhost:3000`
- Verificar `VITE_API_BASE_URL` en `.env`

### Cookie issues
- Asegurarse que `withCredentials: true` está configurado
- En desarrollo, el navegador puede bloquear cookies de `localhost`
- Usar `http://localhost` en lugar de `127.0.0.1`

### TypeScript errors
```bash
npm run build  # Compilar y revisar errores
```

## Deployment

Para producción:
```bash
npm run build
# Copiar contenido de dist/ a servidor web
```

La aplicación está optimizada para deployment estático. Configurar el servidor web para:
1. Servir `dist/index.html` como fallback
2. Servir assets con cache headers
3. Configurar CORS apropiadamente

## Soporte

Para problemas o preguntas sobre el frontend, revisar:
- `/frontend/docs/FRONTEND_DEVELOPMENT_GUIDE.md`
- `/frontend/docs/QUICK_REFERENCE.md`
- Documentación de API en `/frontend/docs/API_DOCUMENTATION.md`
