import { useParams, useNavigate } from 'react-router-dom'
import { useProduct } from '@/hooks/useProducts'
import { ProductGallery } from '@/components/features/products/ProductGallery'
import { formatPrice } from '@/lib/utils'
import { useToast } from '@/hooks/useToast'
import { useAuth } from '@/hooks/useAuth'
import { useCartStore } from '@/stores/cart.store'
import { useState } from 'react'

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const { isAuthenticated } = useAuth()
  const [quantity, setQuantity] = useState(1)
  const { addItem, isLoading: isAddingToCart } = useCartStore()

  const { data: product, isLoading, error } = useProduct(id || '')

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse mx-auto mb-4" />
          <p>Cargando producto...</p>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Producto no encontrado</h1>
          <button
            onClick={() => navigate('/products')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Volver al catálogo
          </button>
        </div>
      </div>
    )
  }

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      toast.info('Debes iniciar sesión para agregar productos al carrito')
      navigate('/login')
      return
    }

    try {
      await addItem({
        productId: product.id,
        quantity,
      })
      toast.success(`${product.name} agregado al carrito`)
    } catch {
      toast.error('Error al agregar al carrito')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate('/products')}
          className="text-blue-600 hover:underline mb-6"
        >
          ← Volver al catálogo
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Galería */}
          <ProductGallery
            images={product.images}
            mainImage={product.mainImage}
            productName={product.name}
          />

          {/* Información */}
          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>

            {/* Categorías */}
            {product.categories.length > 0 && (
              <div className="flex gap-2 mb-4">
                {product.categories.map((cat) => (
                  <span
                    key={cat.id}
                    className="px-3 py-1 bg-gray-200 text-gray-800 text-xs rounded-full"
                  >
                    {cat.name}
                  </span>
                ))}
              </div>
            )}

            {/* Precio */}
            <div className="mb-6">
              <p className="text-gray-600 text-sm mb-1">Precio</p>
              <p className="text-4xl font-bold text-blue-600">
                {formatPrice(product.price)}
              </p>
            </div>

            {/* Stock */}
            <div className="mb-6">
              <p className={`text-sm font-medium ${
                product.stock > 0 ? 'text-green-600' : 'text-red-600'
              }`}>
                {product.stock > 0
                  ? `${product.stock} unidades disponibles`
                  : 'Producto agotado'}
              </p>
            </div>

            {/* SKU */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <p className="text-gray-600 text-sm">
                <strong>SKU:</strong> {product.sku}
              </p>
            </div>

            {/* Descripción */}
            <div className="mb-8">
              <h2 className="text-xl font-bold mb-3">Descripción</h2>
              <p className="text-gray-700 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Cantidad y Carrito */}
            {product.stock > 0 && (
              <div className="flex gap-4">
                <div className="flex items-center border border-gray-300 rounded-lg">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="px-4 py-2 hover:bg-gray-100"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) =>
                      setQuantity(
                        Math.min(product.stock, Math.max(1, parseInt(e.target.value) || 1))
                      )
                    }
                    className="w-20 text-center border-0 focus:ring-0"
                    min="1"
                    max={product.stock}
                  />
                  <button
                    onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                    className="px-4 py-2 hover:bg-gray-100"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={isAddingToCart}
                  className="flex-1 px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
                >
                  {isAddingToCart ? 'Agregando...' : 'Agregar al carrito'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
