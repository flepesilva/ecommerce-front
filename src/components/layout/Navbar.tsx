import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'
import { useCartStore } from '@/stores/cart.store'
import { useToast } from '@/hooks/useToast'
import { useCategories } from '@/hooks/useProducts'
import { getImageUrl } from '@/lib/utils'
import { useState } from 'react'

export function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, isAuthenticated, logout } = useAuth()
  const cart = useCartStore((state) => state.cart)
  const toast = useToast()
  const { data: categories = [] } = useCategories()
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleLogout = async () => {
    try {
      await logout()
      toast.success('Sesión cerrada correctamente')
      navigate('/')
    } catch {
      toast.error('Error al cerrar sesión')
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
      setSearchQuery('')
    }
  }

  const handleCategoryClick = (categoryId: string, categoryName: string) => {
    navigate(`/products?category=${categoryId}`)
  }

  const cartCount = cart ? cart.reduce((sum, item) => sum + item.quantity, 0) : 0

  return (
    <nav className="bg-white border-b border-gray-200">
      {/* Primera fila: Navbar principal */}
      <div className="container mx-auto px-4 py-4 flex items-center justify-between gap-3 md:gap-4">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 md:gap-3 flex-shrink-0">
          <img
            src="/logo.png"
            alt="E-Commerce Logo"
            className="h-12 md:h-16 w-auto"
            onError={(e) => {
              // Fallback si la imagen no existe
              e.currentTarget.style.display = 'none'
            }}
          />
          <img
            src="/name.png"
            alt="E-Commerce Name"
            className="h-8 md:h-10 w-auto"
            onError={(e) => {
              // Fallback al texto si la imagen no existe
              e.currentTarget.style.display = 'none'
              const textLogo = e.currentTarget.nextElementSibling
              if (textLogo) textLogo.classList.remove('hidden')
            }}
          />
          <span className="text-2xl font-bold text-blue-600 hidden">
            E-Commerce
          </span>
        </Link>

        {/* Links y Categorías */}
        <div className="hidden md:flex items-center gap-3 lg:gap-6 flex-wrap">
          {/* Botón Ver todos los productos */}
          <Link
            to="/products"
            className={`font-medium transition ${
              location.pathname === '/products' && !location.search
                ? 'text-blue-600'
                : 'text-gray-700 hover:text-blue-600'
            }`}
          >
            Todos los productos
          </Link>

          {/* Categorías desplegadas */}
          {categories.length > 0 ? (
            categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category.id, category.name)}
                className="font-medium text-gray-700 hover:text-blue-600 transition"
              >
                {category.name}
              </button>
            ))
          ) : (
            <span className="text-sm text-gray-500">Cargando...</span>
          )}

          <Link
            to="/contact"
            className={`font-medium transition ${
              location.pathname === '/contact'
                ? 'text-blue-600'
                : 'text-gray-700 hover:text-blue-600'
            }`}
          >
            Contacto
          </Link>
        </div>

        {/* Espaciador para empujar actions a la derecha */}
        <div className="flex-1"></div>

        {/* Actions */}
        <div className="flex items-center gap-2 md:gap-4">
          {/* Botón de menú hamburguesa (solo móvil) */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-gray-700 hover:text-blue-600 transition"
            aria-label="Menú"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Carrito */}
          {isAuthenticated && (
            <Link
              to="/cart"
              className="relative p-2 text-gray-700 hover:text-blue-600 transition"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Usuario */}
          {isAuthenticated && user ? (
            <div className="relative">
              <button
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className="flex items-center gap-2 p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              >
                <img
                  src={getImageUrl(user.avatarUrl) || 'https://via.placeholder.com/32'}
                  alt={user.firstName}
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span className="hidden sm:inline text-sm font-medium">
                  {user.firstName}
                </span>
              </button>

              {/* Dropdown */}
              {isUserMenuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                  {/* El backend retorna role en mayúsculas, hacemos comparación case-insensitive */}
                  {user.role.toLowerCase() === 'admin' && (
                    <Link
                      to="/admin"
                      className="block px-4 py-2 text-blue-600 font-medium hover:bg-blue-50 first:rounded-t-lg border-b border-gray-200"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      Panel Admin
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-50"
                    onClick={() => setIsUserMenuOpen(false)}
                  >
                    Mi Perfil
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-50 last:rounded-b-lg"
                  >
                    Cerrar Sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/login"
              className="px-3 md:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition text-sm lg:text-base whitespace-nowrap"
            >
              Acceder
            </Link>
          )}
        </div>
      </div>

      {/* Menú móvil desplegable */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="container mx-auto px-4 py-3 flex flex-col gap-2">
            {/* Panel Admin (solo para admins) */}
            {isAuthenticated && user?.role === 'admin' && (
              <>
                <Link
                  to="/admin"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="py-2 px-3 rounded-lg font-medium text-blue-600 bg-blue-50 border border-blue-200 transition"
                >
                  Panel Admin
                </Link>
                <div className="border-t border-gray-200 my-2"></div>
              </>
            )}

            {/* Ver todos los productos */}
            <Link
              to="/products"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`py-2 px-3 rounded-lg font-medium transition ${
                location.pathname === '/products' && !location.search
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Todos los productos
            </Link>

            {/* Categorías */}
            {categories.length > 0 && (
              <>
                <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-3 pt-2">
                  Categorías
                </div>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => {
                      handleCategoryClick(category.id, category.name)
                      setIsMobileMenuOpen(false)
                    }}
                    className="py-2 px-3 text-left rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
                  >
                    {category.name}
                  </button>
                ))}
              </>
            )}

            {/* Contacto */}
            <Link
              to="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`py-2 px-3 rounded-lg font-medium transition ${
                location.pathname === '/contact'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              Contacto
            </Link>
          </div>
        </div>
      )}

      {/* Segunda fila: Buscador */}
      <div className="border-t border-gray-200 bg-gray-50">
        <div className="container mx-auto px-4 py-3">
          <form onSubmit={handleSearch} className="flex max-w-2xl mx-auto">
            <input
              type="text"
              placeholder="Buscar productos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
            <button
              type="submit"
              className="px-6 py-2.5 bg-blue-600 text-white rounded-r-lg hover:bg-blue-700 transition font-medium flex items-center gap-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <span className="hidden sm:inline">Buscar</span>
            </button>
          </form>
        </div>
      </div>
    </nav>
  )
}
