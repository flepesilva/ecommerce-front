import { Address } from '@/types'
import { useState } from 'react'
import { AddressForm, AddressFormData } from './AddressForm'
import { addressService } from '@/services/addresses'
import { useToast } from '@/hooks/useToast'

interface AddressSelectorProps {
  addresses: Address[]
  selectedAddressId?: string
  onSelect: (addressId: string) => void
  onAddressCreated: () => void
}

export function AddressSelector({
  addresses,
  selectedAddressId,
  onSelect,
  onAddressCreated,
}: AddressSelectorProps) {
  const [showForm, setShowForm] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const toast = useToast()

  const handleCreateAddress = async (data: AddressFormData) => {
    try {
      setIsCreating(true)
      await addressService.createAddress(data)
      toast.success('Dirección creada correctamente')
      setShowForm(false)
      onAddressCreated()
    } catch {
      toast.error('Error al crear la dirección')
    } finally {
      setIsCreating(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Direcciones Existentes */}
      {addresses.length > 0 && !showForm && (
        <div className="space-y-2">
          {addresses.map((address) => (
            <label key={address.id} className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50">
              <input
                type="radio"
                name="address"
                value={address.id}
                checked={selectedAddressId === address.id}
                onChange={() => onSelect(address.id)}
                className="mt-1"
              />
              <div className="flex-1">
                <p className="font-medium">
                  {address.streetAddress}
                  {address.apartmentNumber && ` ${address.apartmentNumber}`}
                </p>
                <p className="text-sm text-gray-600">
                  {address.city}, {address.country}
                </p>
                {address.state && (
                  <p className="text-sm text-gray-600">{address.state}</p>
                )}
                <div className="mt-2">
                  <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">
                    {address.addressType === 'HOME' ? 'Casa' : 'Trabajo'}
                  </span>
                  {address.isDefault && (
                    <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                      Por defecto
                    </span>
                  )}
                </div>
              </div>
            </label>
          ))}
        </div>
      )}

      {/* Formulario de Nueva Dirección */}
      {showForm ? (
        <div className="border border-gray-200 rounded-lg p-4">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold">Nueva Dirección</h3>
            <button
              onClick={() => setShowForm(false)}
              className="text-gray-600 hover:text-gray-900"
            >
              ✕
            </button>
          </div>
          <AddressForm onSubmit={handleCreateAddress} isLoading={isCreating} />
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
        >
          + Agregar Nueva Dirección
        </button>
      )}
    </div>
  )
}
