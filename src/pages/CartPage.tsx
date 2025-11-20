import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '@/stores/cart.store'
import { useToast } from '@/hooks/useToast'
import { formatPrice, getImageUrl } from '@/lib/utils'
import { ProtectedRoute } from '@/components/ProtectedRoute'

function CartPageContent() {
  const navigate = useNavigate()
  const toast = useToast()
  const { isLoading, error, cart, getCart, updateItem, removeItem } = useCartStore()

  useEffect(() => {
    getCart()
  }, [getCart])

  useEffect(() => {
    if (error) {
      toast.error(error)
    }
  }, [error, toast])

  if (isLoading && !cart) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p>Cargando carrito...</p>
      </div>
    )
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-8">Mi Carrito</h1>
          <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
            <p className="text-gray-600 text-lg mb-6">Tu carrito está vacío</p>
            <button
              onClick={() => navigate('/products')}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Continuar comprando
            </button>
          </div>
        </div>
      </div>
    )
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const tax = subtotal * 0.19 // IVA 19%
  const total = subtotal + tax

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) {
      await handleRemoveItem(itemId)
      return
    }
    try {
      await updateItem(itemId, newQuantity)
      toast.success('Cantidad actualizada')
    } catch {
      toast.error('Error al actualizar la cantidad')
    }
  }

  const handleRemoveItem = async (itemId: string) => {
    try {
      await removeItem(itemId)
      toast.success('Producto eliminado del carrito')
    } catch {
      toast.error('Error al eliminar del carrito')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Mi Carrito</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Productos */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="flex gap-4 p-4 border-b border-gray-200 last:border-b-0"
                >
                  {/* Imagen */}
                  <img
                    src={getImageUrl(item.product?.mainImage) || 'https://via.placeholder.com/96x96?text=No+Image'}
                    alt={item.product?.name}
                    className="w-24 h-24 object-cover rounded-lg"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).src =
                        'https://via.placeholder.com/96x96?text=No+Image'
                    }}
                  />

                  {/* Información */}
                  <div className="flex-1">
                    <h3 className="font-semibold mb-1">
                      {item.product?.name || 'Producto'}
                    </h3>
                    <p className="text-blue-600 font-bold">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  {/* Cantidad */}
                  <div className="flex items-center border border-gray-300 rounded-lg">
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50"
                      disabled={isLoading}
                    >
                      −
                    </button>
                    <span className="px-4 py-1 border-l border-r border-gray-300">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      className="px-3 py-1 hover:bg-gray-100 disabled:opacity-50"
                      disabled={isLoading}
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal */}
                  <div className="text-right min-w-24">
                    <p className="font-bold">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-red-600 text-sm hover:underline disabled:opacity-50"
                      disabled={isLoading}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate('/products')}
              className="mt-4 text-blue-600 hover:underline"
            >
              ← Continuar comprando
            </button>
          </div>

          {/* Resumen */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-4 h-fit">
              <h2 className="text-xl font-bold mb-4">Resumen</h2>

              <div className="space-y-3 mb-6 pb-6 border-b border-gray-200">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">IVA (19%)</span>
                  <span className="font-medium">{formatPrice(tax)}</span>
                </div>
              </div>

              <div className="flex justify-between mb-6">
                <span className="text-lg font-bold">Total</span>
                <span className="text-2xl font-bold text-blue-600">
                  {formatPrice(total)}
                </span>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400"
                disabled={isLoading}
              >
                Proceder al checkout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function CartPage() {
  return (
    <ProtectedRoute>
      <CartPageContent />
    </ProtectedRoute>
  )
}
