import { useEffect, useState, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { orderService } from '@/services/orders'
import { useToast } from '@/hooks/useToast'
import { Order } from '@/types'
import { formatPrice, formatDate, getImageUrl } from '@/lib/utils'

export function OrderDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const toast = useToast()
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isDownloadingReceipt, setIsDownloadingReceipt] = useState(false)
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

  const handleDownloadReceipt = async () => {
    if (!id) return

    try {
      setIsDownloadingReceipt(true)
      const blob = await orderService.getReceipt(id)

      // Crear URL temporal y descargar
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `voucher-orden-${order?.orderNumber || id}.pdf`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)

      toast.success('Voucher descargado correctamente')
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Error al descargar el voucher'
      toast.error(Array.isArray(errorMessage) ? errorMessage[0] : errorMessage)
    } finally {
      setIsDownloadingReceipt(false)
    }
  }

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
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-800'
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
      case 'PROCESSING':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'COMPLETED': 'Completada',
      'CANCELLED': 'Cancelada',
      'PENDING': 'Pendiente',
      'PROCESSING': 'Procesando',
    }
    return labels[status] || status
  }

  const getPaymentStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      'AUTHORIZED': 'Autorizado',
      'REJECTED': 'Rechazado',
      'PENDING': 'Pendiente',
      'PROCESSING': 'Procesando',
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
                <p className="text-gray-600 text-sm">Buy Order</p>
                <p className="text-lg font-bold font-mono">{order.buyOrder}</p>
              </div>
              <div>
                <p className="text-gray-600 text-sm">Fecha de Creación</p>
                <p className="text-lg font-bold">{formatDate(order.createdAt)}</p>
              </div>
              {order.paidAt && (
                <div>
                  <p className="text-gray-600 text-sm">Fecha de Pago</p>
                  <p className="text-lg font-bold">{formatDate(order.paidAt)}</p>
                </div>
              )}
              {order.cancelledAt && (
                <div>
                  <p className="text-gray-600 text-sm">Fecha de Cancelación</p>
                  <p className="text-lg font-bold text-red-600">{formatDate(order.cancelledAt)}</p>
                </div>
              )}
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
              <div>
                <p className="text-gray-600 text-sm">Proveedor de Pago</p>
                <p className="text-lg font-bold">{order.paymentProvider}</p>
              </div>
            </div>
          </div>

          {/* Productos */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h2 className="text-lg font-bold mb-4">Productos</h2>
            <div className="space-y-3">
              {order.items && order.items.length > 0 ? (
                order.items.map((item, index) => {
                  // Calcular precio con validación
                  const itemPrice = item.price || 0
                  const itemQuantity = item.quantity || 1
                  const totalItemPrice = itemPrice * itemQuantity

                  return (
                    <div key={item.id || `item-${index}`} className="flex gap-4 p-4 bg-gray-50 rounded-lg">
                      {/* Imagen del producto */}
                      <div className="w-20 h-20 flex-shrink-0">
                        {item.product?.mainImage ? (
                          <img
                            src={getImageUrl(item.product.mainImage) || 'https://via.placeholder.com/80x80?text=Sin+Imagen'}
                            alt={item.product?.name || 'Producto'}
                            className="w-full h-full object-cover rounded-lg"
                            onError={(e) => {
                              ;(e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x80?text=Sin+Imagen'
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gray-200 rounded-lg flex items-center justify-center">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>

                      {/* Información del producto */}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">
                          {item.product?.name || 'Producto no disponible'}
                        </p>
                        {item.product?.sku && (
                          <p className="text-xs text-gray-500 font-mono mt-1">SKU: {item.product.sku}</p>
                        )}
                        {!item.product && item.productId && (
                          <p className="text-xs text-gray-400 font-mono mt-1">ID: {item.productId}</p>
                        )}
                        <p className="text-sm text-gray-600 mt-1">Cantidad: {itemQuantity}</p>
                      </div>

                      {/* Precio */}
                      <div className="text-right flex-shrink-0">
                        {itemPrice > 0 ? (
                          <>
                            <p className="font-bold text-lg text-gray-900">{formatPrice(totalItemPrice)}</p>
                            <p className="text-sm text-gray-600">{formatPrice(itemPrice)} c/u</p>
                          </>
                        ) : (
                          <p className="text-sm text-gray-400 italic">Precio no disponible</p>
                        )}
                      </div>
                    </div>
                  )
                })
              ) : (
                <p className="text-gray-600">No hay productos en esta orden</p>
              )}
            </div>

            {/* Subtotal de productos */}
            <div className="mt-4 pt-4 border-t border-gray-300">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">
                  Subtotal ({order.items?.length || 0} {order.items?.length === 1 ? 'producto' : 'productos'}):
                </span>
                <span className="text-xl font-bold text-gray-900">{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>

          {/* Resumen de Pago */}
          <div className="mb-8 pb-8 border-b border-gray-200">
            <h2 className="text-lg font-bold mb-4">Resumen de Pago</h2>

            {/* Detalles de pago solo si está disponible */}
            {order.paymentData && Object.keys(order.paymentData).length > 0 ? (
              <div className="space-y-2 mb-4 bg-gray-50 p-4 rounded-lg">
                {(order.paymentData as any).authorization_code && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Código de Autorización:</span>
                    <span className="font-mono font-bold">{(order.paymentData as any).authorization_code}</span>
                  </div>
                )}
                {(order.paymentData as any).card_detail?.card_number && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tarjeta:</span>
                    <span className="font-medium">{(order.paymentData as any).card_detail.card_number}</span>
                  </div>
                )}
                {(order.paymentData as any).transaction_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Fecha Transacción:</span>
                    <span className="font-medium">{formatDate((order.paymentData as any).transaction_date)}</span>
                  </div>
                )}
                {(order.paymentData as any).payment_type_code && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tipo de Pago:</span>
                    <span className="font-medium">
                      {(order.paymentData as any).payment_type_code === 'VD' ? 'Débito' :
                       (order.paymentData as any).payment_type_code === 'VN' ? 'Crédito' :
                       (order.paymentData as any).payment_type_code}
                    </span>
                  </div>
                )}
              </div>
            ) : order.paymentStatus === 'PENDING' || order.paymentStatus === 'PROCESSING' ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <p className="text-yellow-800 text-sm">
                  El pago aún está siendo procesado. Los detalles de la transacción aparecerán una vez confirmado.
                </p>
              </div>
            ) : null}

            {/* Monto Total */}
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
            {order.shippingStreetAddress ? (
              <div className="bg-blue-50 rounded-lg p-6">
                <p className="font-medium mb-2">{order.shippingStreetAddress}</p>
                {order.shippingApartmentNumber && <p className="text-gray-600">{order.shippingApartmentNumber}</p>}
                <p className="text-gray-600">
                  {order.shippingCity}
                  {order.shippingState && `, ${order.shippingState}`}
                </p>
                <p className="text-gray-600">{order.shippingCountry}</p>
                {order.shippingPostalCode && <p className="text-gray-600">Código Postal: {order.shippingPostalCode}</p>}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-6 text-gray-500 italic">
                Dirección de envío no especificada
              </div>
            )}
          </div>

          {/* Botones de acción */}
          <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={() => navigate('/profile')}
              className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Volver a Mis Órdenes
            </button>

            {/* Botón de descarga solo si el pago está autorizado */}
            {order.paymentStatus === 'AUTHORIZED' && (
              <button
                onClick={handleDownloadReceipt}
                disabled={isDownloadingReceipt}
                className="flex-1 px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition flex items-center justify-center gap-2"
              >
                {isDownloadingReceipt ? (
                  <>
                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Descargando...
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    Descargar Voucher
                  </>
                )}
              </button>
            )}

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
