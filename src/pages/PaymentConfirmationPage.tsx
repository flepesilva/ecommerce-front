import { useEffect, useState, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { orderService } from '@/services/orders'
import { useToast } from '@/hooks/useToast'
import { Order } from '@/types'
import { formatPrice, formatDate } from '@/lib/utils'

interface PaymentResponse {
  message: string
  orderId: number
  paymentStatus: 'AUTHORIZED' | 'REJECTED' | 'PENDING'
  paymentData?: {
    response_code: string
    authorization_code: string
    transaction_date: string
    amount: number
    vci: string
    status: string
    card_detail?: {
      card_number: string
    }
  }
}

export function PaymentConfirmationPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const toast = useToast()
  const [order, setOrder] = useState<Order | null>(null)
  const [paymentResponse, setPaymentResponse] = useState<PaymentResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const hasConfirmedRef = useRef(false)

  useEffect(() => {
    const confirmPayment = async () => {
      // Evitar ejecutar múltiples veces
      if (hasConfirmedRef.current) {
        return
      }

      try {
        const token_ws = searchParams.get('token_ws')
        if (!token_ws) {
          setError('Token de pago no encontrado')
          setIsLoading(false)
          return
        }

        hasConfirmedRef.current = true

        const response = await orderService.confirmPayment(token_ws)
        setOrder(response as unknown as Order)
        setPaymentResponse(response as unknown as PaymentResponse)

        if ((response as any).paymentStatus === 'AUTHORIZED') {
          toast.success('¡Pago confirmado exitosamente!')
        } else {
          toast.error('El pago no fue autorizado')
        }
      } catch (err: any) {
        const errorMessage = err.response?.data?.message || 'Error al confirmar el pago'
        setError(Array.isArray(errorMessage) ? errorMessage[0] : errorMessage)
        toast.error('Error al confirmar el pago')
      } finally {
        setIsLoading(false)
      }
    }

    confirmPayment()
  }, [searchParams, toast])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-gray-200 rounded-full animate-pulse mx-auto mb-4" />
          <p>Confirmando pago...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg border border-red-200 p-8 max-w-md w-full">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error en el Pago</h1>
          <p className="text-gray-600 mb-6">{error || 'Ocurrió un error desconocido'}</p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/products')}
              className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Continuar comprando
            </button>
            <button
              onClick={() => navigate('/cart')}
              className="flex-1 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Ver carrito
            </button>
          </div>
        </div>
      </div>
    )
  }

  const isSuccess = (paymentResponse?.paymentStatus === 'AUTHORIZED')

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-3xl">
        <div className={`bg-white rounded-lg border p-8 text-center ${
          isSuccess ? 'border-green-200' : 'border-yellow-200'
        }`}>
          {/* Ícono */}
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 ${
            isSuccess ? 'bg-green-100' : 'bg-yellow-100'
          }`}>
            <span className={`text-3xl ${
              isSuccess ? 'text-green-600' : 'text-yellow-600'
            }`}>
              {isSuccess ? '✓' : '!'}
            </span>
          </div>

          {/* Título */}
          <h1 className={`text-3xl font-bold mb-2 ${
            isSuccess ? 'text-green-600' : 'text-yellow-600'
          }`}>
            {isSuccess ? '¡Pago Confirmado!' : 'Pago Pendiente'}
          </h1>

          <p className="text-gray-600 mb-8">
            {isSuccess
              ? 'Tu pedido ha sido recibido y será procesado próximamente'
              : 'Tu pedido está en espera de confirmación del pago'}
          </p>

          {/* Detalles de la Transacción */}
          <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Número de Orden:</span>
              <span className="font-bold">{paymentResponse?.orderId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Estado del Pago:</span>
              <span className={`font-bold ${
                isSuccess ? 'text-green-600' : 'text-yellow-600'
              }`}>
                {isSuccess ? 'Autorizado' : paymentResponse?.paymentStatus}
              </span>
            </div>
            {paymentResponse?.paymentData && (
              <>
                <div className="border-t border-gray-200 pt-3 mt-3">
                  <p className="font-bold text-gray-800 mb-2">Detalles de Pago:</p>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Código de Autorización:</span>
                  <span className="font-mono font-bold">{paymentResponse.paymentData.authorization_code}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tarjeta:</span>
                  <span className="font-medium">{paymentResponse.paymentData.card_detail?.card_number || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Monto:</span>
                  <span className="font-bold text-blue-600">{formatPrice(paymentResponse.paymentData.amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Fecha Transacción:</span>
                  <span className="font-medium">{formatDate(paymentResponse.paymentData.transaction_date)}</span>
                </div>
              </>
            )}
            <div className="flex justify-between border-t border-gray-200 pt-3">
              <span className="font-bold">Monto Total:</span>
              <span className="text-2xl font-bold text-blue-600">
                {order ? formatPrice(order.totalAmount) : 'N/A'}
              </span>
            </div>
          </div>

          {/* Items de la Orden */}
          {order && order.items && (
            <div className="mb-8">
              <h2 className="text-lg font-bold mb-4 text-left">Productos</h2>
              <div className="space-y-2">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm py-2 border-b border-gray-200">
                    <span>Producto {item.productId}</span>
                    <span>
                      x{item.quantity} @ {formatPrice(item.price)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Dirección de Envío */}
          {order && (
            <div className="bg-blue-50 rounded-lg p-6 mb-8 text-left">
              <h3 className="font-bold mb-3">Dirección de Envío</h3>
              <p>{order.shippingStreetAddress}</p>
              {order.shippingApartmentNumber && <p>{order.shippingApartmentNumber}</p>}
              <p>
                {order.shippingCity}, {order.shippingState}
              </p>
              <p>{order.shippingCountry}</p>
              {order.shippingPostalCode && <p>{order.shippingPostalCode}</p>}
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/orders')}
              className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
            >
              Ver Mis Órdenes
            </button>
            <button
              onClick={() => navigate('/products')}
              className="flex-1 px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
            >
              Continuar Comprando
            </button>
          </div>

          {/* Nota */}
          <p className="text-sm text-gray-600 mt-6">
            Recibirás un email de confirmación con más detalles de tu pedido.
          </p>
        </div>
      </div>
    </div>
  )
}
