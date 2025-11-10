import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { orderService } from '@/services/orders'
import { useToast } from '@/hooks/useToast'
import { Order } from '@/types'
import { formatPrice, formatDate } from '@/lib/utils'

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const hasLoadedRef = useRef(false)

  useEffect(() => {
    // Evitar cargar múltiples veces
    if (hasLoadedRef.current) {
      return
    }

    const loadOrder = async () => {
      try {
        if (!id) {
          setError('ID de orden no encontrado')
          setIsLoading(false)
          return
        }

        hasLoadedRef.current = true
        const orderData = await orderService.getOrder(id)
        setOrder(orderData)
      } catch (err: any) {
        const errorMessage = err.response?.data?.message || 'Error al cargar la orden'
        setError(Array.isArray(errorMessage) ? errorMessage[0] : errorMessage)
        toast.error('Error al cargar los detalles de la orden')
      } finally {
        setIsLoading(false)
      }
    }

    loadOrder()
  }, [id])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse mx-auto mb-4" />
          <p>Cargando detalles de la orden...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg border border-red-200 p-8 max-w-md w-full">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-gray-600 mb-6">{error || 'No se encontró la orden'}</p>
          <button
            onClick={() => navigate('/profile')}
            className="w-full px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Volver a Mis Órdenes
          </button>
        </div>
      </div>
    )
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-100 text-green-800'
      case 'CANCELLED':
        return 'bg-red-100 text-red-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case 'AUTHORIZED':
        return 'bg-green-100 text-green-800'
      case 'REJECTED':
        return 'bg-red-100 text-red-800'
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'COMPLETED': 'Completada',
      'CANCELLED': 'Cancelada',
      'PENDING': 'Pendiente',
    }
    return labels[status] || status
  }

  const getPaymentStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'AUTHORIZED': 'Autorizado',
      'REJECTED': 'Rechazado',
      'PENDING': 'Pendiente',
    }
    return labels[status] || status
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        {/* Encabezado */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Detalles de la Orden</h1>
            <p className="text-gray-600 mt-2">Orden #{order.orderNumber}</p>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
          >
            ← Volver
          </button>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-8">
          {/* Información de la Orden */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h2 className="text-lg font-bold mb-4">Información General</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-600 text-sm">Número de Orden</p>
                <p className="text-lg font-bold">{order.orderNumber}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Fecha</p>
                <p className="text-lg font-bold">{formatDate(order.createdAt)}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Estado de la Orden</p>
                <div className="mt-1">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {getStatusLabel(order.status)}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Estado del Pago</p>
                <div className="mt-1">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${getPaymentStatusColor(order.paymentStatus)}`}>
                    {getPaymentStatusLabel(order.paymentStatus)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Productos */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h2 className="text-lg font-bold mb-4">Productos</h2>
            <div className="space-y-3">
              {order.items && order.items.length > 0 ? (
                order.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">Producto {item.productId}</p>
                      <p className="text-sm text-gray-600">Cantidad: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">{formatPrice(item.price * item.quantity)}</p>
                      <p className="text-sm text-gray-600">{formatPrice(item.price)} c/u</p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-600">No hay productos en esta orden</p>
              )}
            </div>
          </div>

          {/* Resumen de Pago */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h2 className="text-lg font-bold mb-4">Resumen de Pago</h2>
            <div className="space-y-2 mb-4">
              {order.paymentData && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Código de Autorización:</span>
                    <span className="font-mono font-bold">{(order.paymentData as any).authorization_code || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tarjeta:</span>
                    <span className="font-medium">{(order.paymentData as any).card_detail?.card_number || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fecha Transacción:</span>
                    <span className="font-medium">{formatDate((order.paymentData as any).transaction_date)}</span>
                  </div>
                </>
              )}
            </div>
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Monto Total:</span>
                <span className="text-3xl font-bold text-blue-600">{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Dirección de Envío */}
          <div className="mb-8">
            <h2 className="text-lg font-bold mb-4">Dirección de Envío</h2>
            <div className="bg-blue-50 rounded-lg p-6">
              <p className="font-medium mb-2">{order.shippingStreetAddress}</p>
              {order.shippingApartmentNumber && <p className="text-gray-600">{order.shippingApartmentNumber}</p>}
              <p className="text-gray-600">
                {order.shippingCity}
                {order.shippingState && `, ${order.shippingState}`}
              </p>
              <p className="text-gray-600">{order.shippingCountry}</p>
              {order.shippingPostalCode && <p className="text-gray-600">{order.shippingPostalCode}</p>}
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex gap-4 pt-4 border-t border-gray-200">
            <button
              onClick={() => navigate('/profile')}
              className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Volver a Mis Órdenes
            </button>
            {order.status === 'PENDING' && (
              <button
                onClick={() => toast.info('Función de cancelación próximamente')}
                className="flex-1 px-6 py-2 border border-red-300 text-red-700 font-medium rounded-lg hover:bg-red-50 transition"
              >
                Cancelar Orden
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
