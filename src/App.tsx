import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import { ToastContainer } from '@/components/ui/Toast'
import { Layout } from '@/components/layout/Layout'
import { useAuthStore } from '@/stores/auth.store'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ProductsPage } from '@/pages/ProductsPage'
import { ProductDetailPage } from '@/pages/ProductDetailPage'
import { CartPage } from '@/pages/CartPage'
import { CheckoutPage } from '@/pages/CheckoutPage'
import { PaymentConfirmationPage } from '@/pages/PaymentConfirmationPage'
import { OrderDetailPage } from '@/pages/OrderDetailPage'
import { ProfilePage } from '@/pages/ProfilePage'

function HomePage() {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Bienvenido a E-Commerce</h1>
        <p className="text-gray-600 mb-8 text-lg">
          Descubre nuestros mejores productos
        </p>
        <a
          href="/products"
          className="inline-block px-8 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
        >
          Ver Catálogo
        </a>
      </div>
    </div>
  )
}

function AppContent() {
  const [isInitializing, setIsInitializing] = useState(true)
  const { getProfile, isAuthenticated } = useAuthStore()

  useEffect(() => {
    // Cargar el perfil si hay sesión persistida
    const initializeAuth = async () => {
      try {
        if (isAuthenticated) {
          await getProfile()
        }
      } catch (error) {
        // Error al cargar perfil, usuario no autenticado
        console.error('Error initializing auth:', error)
      } finally {
        setIsInitializing(false)
      }
    }

    initializeAuth()
  }, [isAuthenticated, getProfile])

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse mx-auto mb-4" />
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/products" element={<ProductsPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/orders/confirm-payment" element={<PaymentConfirmationPage />} />
      <Route path="/orders/:id" element={<OrderDetailPage />} />
      <Route path="/profile" element={<ProfilePage />} />
    </Routes>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <Router>
        <Layout>
          <AppContent />
          <ToastContainer />
        </Layout>
      </Router>
    </ErrorBoundary>
  )
}

export default App
