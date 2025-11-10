import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '@/stores/cart.store'
import { useToast } from '@/hooks/useToast'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { AddressSelector } from '@/components/features/checkout/AddressSelector'
import { addressService } from '@/services/addresses'
import { orderService } from '@/services/orders'
import { Address } from '@/types'
import { formatPrice } from '@/lib/utils'

type CheckoutStep = 'address' | 'review' | 'payment'

function CheckoutPageContent() {
  const navigate = useNavigate()
  const toast = useToast()
  const cart = useCartStore((state) => state.cart)
  const { clearCart } = useCartStore()
  const [step, setStep] = useState<CheckoutStep>('address')
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    loadAddresses()
  }, [])

  const loadAddresses = async () => {
    try {
      const data = await addressService.getAddresses()
      setAddresses(data)
      const defaultAddress = data.find((a) => a.isDefault)
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id)
      }
    } catch {
      toast.error('Error al cargar las direcciones')
    }
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-8">Checkout</h1>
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
  const tax = subtotal * 0.19
  const total = subtotal + tax

  const handleProceedToPayment = async () => {
    if (!selectedAddressId) {
      toast.error('Selecciona una dirección de envío')
      return
    }

    try {
      setIsLoading(true)
      const order = await orderService.createOrder({
        shippingAddressId: selectedAddressId,
        items: cart.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      })

      const paymentResponse = await orderService.initiatePayment(order.id)
      await clearCart()

      // Crear formulario HTML con el token de Webpay y enviarlo al redirectUrl
      const form = document.createElement('form')
      form.method = 'POST'
      form.action = paymentResponse.redirectUrl

      const tokenInput = document.createElement('input')
      tokenInput.type = 'hidden'
      tokenInput.name = 'token_ws'
      tokenInput.value = paymentResponse.token

      form.appendChild(tokenInput)
      document.body.appendChild(form)
      form.submit()
    } catch {
      toast.error('Error al procesar el pago')
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        {/* Indicador de Pasos */}
        <div className="mb-8 flex justify-between">
          <div className={`flex-1 text-center pb-2 border-b-2 ${
            step === 'address' ? 'border-blue-600 text-blue-600 font-bold' : 'border-gray-200'
          }`}>
            1. Dirección
          </div>
          <div className={`flex-1 text-center pb-2 border-b-2 ${
            step === 'review' ? 'border-blue-600 text-blue-600 font-bold' : 'border-gray-200'
          }`}>
            2. Revisar
          </div>
          <div className={`flex-1 text-center pb-2 border-b-2 ${
            step === 'payment' ? 'border-blue-600 text-blue-600 font-bold' : 'border-gray-200'
          }`}>
            3. Pagar
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contenido Principal */}
          <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
            {step === 'address' && (
              <>
                <h2 className="text-xl font-bold mb-6">Dirección de Envío</h2>
                <AddressSelector
                  addresses={addresses}
                  selectedAddressId={selectedAddressId}
                  onSelect={setSelectedAddressId}
                  onAddressCreated={loadAddresses}
                />
                <button
                  onClick={() => setStep('review')}
                  disabled={!selectedAddressId || isLoading}
                  className="mt-6 w-full px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
                >
                  Continuar
                </button>
              </>
            )}

            {step === 'review' && (
              <>
                <h2 className="text-xl font-bold mb-6">Revisar Orden</h2>
                <div className="space-y-4 mb-6">
                  {cart.map((item) => (
                    <div key={item.id} className="flex justify-between items-center pb-4 border-b border-gray-200">
                      <div>
                        <p className="font-medium">{item.product?.name}</p>
                        <p className="text-sm text-gray-600">
                          {item.quantity}x {formatPrice(item.price)}
                        </p>
                      </div>
                      <p className="font-semibold">
                        {formatPrice(item.price * item.quantity)}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mb-6 pb-6 border-b border-gray-200">
                  <div className="flex justify-between mb-2">
                    <span>Subtotal:</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>IVA (19%):</span>
                    <span>{formatPrice(tax)}</span>
                  </div>
                </div>

                <div className="flex justify-between mb-6">
                  <span className="font-bold">Total:</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {formatPrice(total)}
                  </span>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep('address')}
                    className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50"
                  >
                    Atrás
                  </button>
                  <button
                    onClick={() => setStep('payment')}
                    className="flex-1 px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700"
                  >
                    Proceder al Pago
                  </button>
                </div>
              </>
            )}

            {step === 'payment' && (
              <>
                <h2 className="text-xl font-bold mb-6">Confirmar Pago</h2>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <p className="text-blue-800">
                    Serás redirigido a Webpay para completar el pago de manera segura.
                  </p>
                </div>

                <div className="mb-6 pb-6 border-b border-gray-200">
                  <p className="text-sm text-gray-600 mb-2">Monto a pagar:</p>
                  <p className="text-3xl font-bold text-blue-600">
                    {formatPrice(total)}
                  </p>
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => setStep('review')}
                    disabled={isLoading}
                    className="flex-1 px-6 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    Atrás
                  </button>
                  <button
                    onClick={handleProceedToPayment}
                    disabled={isLoading}
                    className="flex-1 px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition"
                  >
                    {isLoading ? 'Procesando...' : 'Ir a Webpay'}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Resumen Lateral */}
          <div className="bg-white rounded-lg border border-gray-200 p-6 h-fit sticky top-4">
            <h2 className="text-lg font-bold mb-4">Resumen</h2>
            <div className="space-y-2 mb-4 pb-4 border-b border-gray-200 max-h-48 overflow-y-auto">
              {cart.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span>{item.product?.name} x{item.quantity}</span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>IVA:</span>
                <span>{formatPrice(tax)}</span>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4">
              <div className="flex justify-between">
                <span className="font-bold">Total:</span>
                <span className="text-xl font-bold text-blue-600">
                  {formatPrice(total)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function CheckoutPage() {
  return (
    <ProtectedRoute>
      <CheckoutPageContent />
    </ProtectedRoute>
  )
}
