import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { useAuth } from '@/hooks/useAuth'
import { useToast } from '@/hooks/useToast'
import { userService } from '@/services/users'
import { orderService } from '@/services/orders'
import { addressService } from '@/services/addresses'
import { Order, Address } from '@/types'
import { formatPrice, formatDate, getImageUrl } from '@/lib/utils'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AddressForm, AddressFormData } from '@/components/features/checkout/AddressForm'

const profileSchema = z.object({
  firstName: z.string().min(1, 'El nombre es requerido'),
  lastName: z.string().min(1, 'El apellido es requerido'),
  email: z.string().email('Email inválido'),
})

type ProfileFormData = z.infer<typeof profileSchema>

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'La contraseña actual es requerida'),
    newPassword: z.string().min(6, 'La nueva contraseña debe tener al menos 6 caracteres'),
    newPasswordConfirm: z.string(),
  })
  .refine((data) => data.newPassword === data.newPasswordConfirm, {
    message: 'Las contraseñas no coinciden',
    path: ['newPasswordConfirm'],
  })

type PasswordFormData = z.infer<typeof passwordSchema>

function ProfilePageContent() {
  const navigate = useNavigate()
  const toast = useToast()
  const queryClient = useQueryClient()
  const { user, getProfile } = useAuth()
  const [tab, setTab] = useState<'profile' | 'password' | 'orders' | 'addresses'>('profile')
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false)
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [showAddressForm, setShowAddressForm] = useState(false)
  const [editingAddress, setEditingAddress] = useState<Address | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Datos de perfil
  const {
    register: registerProfile,
    handleSubmit: handleSubmitProfile,
    formState: { errors: profileErrors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName,
      lastName: user?.lastName,
      email: user?.email,
    },
  })

  // Cambio de contraseña
  const {
    register: registerPassword,
    handleSubmit: handleSubmitPassword,
    formState: { errors: passwordErrors },
    reset: resetPasswordForm,
  } = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
  })

  // Órdenes
  const { data: ordersData, isLoading: isLoadingOrders } = useQuery({
    queryKey: ['user-orders'],
    queryFn: () => orderService.getOrders(0, 10),
  })

  // Manejar ambas estructuras: array directo o objeto paginado
  const orders = Array.isArray(ordersData) ? ordersData : ordersData?.data || []

  // Direcciones
  const { data: addresses = [], isLoading: isLoadingAddresses } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => addressService.getAddresses(),
  })

  // Mutations para direcciones
  const createAddressMutation = useMutation({
    mutationFn: addressService.createAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
      toast.success('Dirección creada correctamente')
      setShowAddressForm(false)
    },
    onError: () => {
      toast.error('Error al crear la dirección')
    },
  })

  const updateAddressMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: AddressFormData }) =>
      addressService.updateAddress(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
      toast.success('Dirección actualizada correctamente')
      setEditingAddress(null)
      setShowAddressForm(false)
    },
    onError: () => {
      toast.error('Error al actualizar la dirección')
    },
  })

  const deleteAddressMutation = useMutation({
    mutationFn: addressService.deleteAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
      toast.success('Dirección eliminada correctamente')
    },
    onError: () => {
      toast.error('Error al eliminar la dirección')
    },
  })

  const setDefaultAddressMutation = useMutation({
    mutationFn: addressService.setDefaultAddress,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] })
      toast.success('Dirección predeterminada actualizada')
    },
    onError: () => {
      toast.error('Error al establecer la dirección predeterminada')
    },
  })

  const handleProfileSubmit = async (data: ProfileFormData) => {
    try {
      setIsUpdatingProfile(true)
      await userService.updateProfile(data)
      await getProfile()
      toast.success('Perfil actualizado correctamente')
    } catch {
      toast.error('Error al actualizar el perfil')
    } finally {
      setIsUpdatingProfile(false)
    }
  }

  const handlePasswordSubmit = async (data: PasswordFormData) => {
    try {
      setIsUpdatingPassword(true)
      await userService.changePassword(data)
      resetPasswordForm()
      toast.success('Contraseña cambiada correctamente')
    } catch {
      toast.error('Error al cambiar la contraseña')
    } finally {
      setIsUpdatingPassword(false)
    }
  }

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return

    try {
      setIsUploadingAvatar(true)
      await userService.uploadAvatar(user.id, file)
      await getProfile()
      toast.success('Avatar actualizado correctamente')
    } catch {
      toast.error('Error al cargar el avatar')
    } finally {
      setIsUploadingAvatar(false)
    }
  }

  // Handlers para direcciones
  const handleAddressSubmit = async (data: AddressFormData) => {
    if (editingAddress) {
      await updateAddressMutation.mutateAsync({ id: editingAddress.id, data })
    } else {
      await createAddressMutation.mutateAsync(data)
    }
  }

  const handleEditAddress = (address: Address) => {
    setEditingAddress(address)
    setShowAddressForm(true)
  }

  const handleDeleteAddress = async (id: string) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta dirección?')) {
      await deleteAddressMutation.mutateAsync(id)
    }
  }

  const handleSetDefaultAddress = async (id: string) => {
    await setDefaultAddressMutation.mutateAsync(id)
  }

  const handleCancelAddressForm = () => {
    setShowAddressForm(false)
    setEditingAddress(null)
  }

  if (!user) {
    return <div>Cargando perfil...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Mi Perfil</h1>

        {/* Tabs */}
        <div className="mb-8 flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setTab('profile')}
            className={`px-4 py-2 font-medium border-b-2 transition ${
              tab === 'profile'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Datos Personales
          </button>
          <button
            onClick={() => setTab('password')}
            className={`px-4 py-2 font-medium border-b-2 transition ${
              tab === 'password'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Cambiar Contraseña
          </button>
          <button
            onClick={() => setTab('addresses')}
            className={`px-4 py-2 font-medium border-b-2 transition ${
              tab === 'addresses'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Mis Direcciones
          </button>
          <button
            onClick={() => setTab('orders')}
            className={`px-4 py-2 font-medium border-b-2 transition ${
              tab === 'orders'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            Mis Órdenes
          </button>
        </div>

        {/* Contenido */}
        <div>
          {tab === 'profile' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Avatar */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
                  <img
                    src={getImageUrl(user.avatarUrl) || 'https://via.placeholder.com/150'}
                    alt="Avatar"
                    className="w-32 h-32 rounded-full mx-auto mb-4 object-cover"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAvatar}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
                  >
                    {isUploadingAvatar ? 'Subiendo...' : 'Cambiar Avatar'}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Máx. 5MB. PNG, JPG, GIF
                  </p>
                </div>
              </div>

              {/* Formulario */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h2 className="text-xl font-bold mb-6">Información Personal</h2>
                  <form onSubmit={handleSubmitProfile(handleProfileSubmit)} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nombre
                      </label>
                      <input
                        type="text"
                        {...registerProfile('firstName')}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={isUpdatingProfile}
                      />
                      {profileErrors.firstName && (
                        <p className="text-red-500 text-sm mt-1">
                          {profileErrors.firstName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Apellido
                      </label>
                      <input
                        type="text"
                        {...registerProfile('lastName')}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={isUpdatingProfile}
                      />
                      {profileErrors.lastName && (
                        <p className="text-red-500 text-sm mt-1">
                          {profileErrors.lastName.message}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        {...registerProfile('email')}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        disabled={isUpdatingProfile}
                      />
                      {profileErrors.email && (
                        <p className="text-red-500 text-sm mt-1">
                          {profileErrors.email.message}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isUpdatingProfile}
                      className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
                    >
                      {isUpdatingProfile ? 'Guardando...' : 'Guardar Cambios'}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {tab === 'password' && (
            <div className="max-w-md">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-xl font-bold mb-6">Cambiar Contraseña</h2>
                <form onSubmit={handleSubmitPassword(handlePasswordSubmit)} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contraseña Actual
                    </label>
                    <input
                      type="password"
                      {...registerPassword('currentPassword')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={isUpdatingPassword}
                    />
                    {passwordErrors.currentPassword && (
                      <p className="text-red-500 text-sm mt-1">
                        {passwordErrors.currentPassword.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nueva Contraseña
                    </label>
                    <input
                      type="password"
                      {...registerPassword('newPassword')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={isUpdatingPassword}
                    />
                    {passwordErrors.newPassword && (
                      <p className="text-red-500 text-sm mt-1">
                        {passwordErrors.newPassword.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Confirmar Contraseña
                    </label>
                    <input
                      type="password"
                      {...registerPassword('newPasswordConfirm')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      disabled={isUpdatingPassword}
                    />
                    {passwordErrors.newPasswordConfirm && (
                      <p className="text-red-500 text-sm mt-1">
                        {passwordErrors.newPasswordConfirm.message}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isUpdatingPassword}
                    className="w-full px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition"
                  >
                    {isUpdatingPassword ? 'Actualizando...' : 'Cambiar Contraseña'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              {isLoadingOrders ? (
                <div className="p-6 text-center">
                  <p>Cargando órdenes...</p>
                </div>
              ) : orders.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          Número
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          Fecha
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          Total
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          Estado
                        </th>
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          Pago
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.map((order: Order) => (
                        <tr
                          key={order.id}
                          onClick={() => navigate(`/orders/${order.id}`)}
                          className="border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition"
                        >
                          <td className="px-6 py-4 text-sm font-medium text-blue-600 hover:underline">
                            {order.orderNumber}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            {formatDate(order.createdAt)}
                          </td>
                          <td className="px-6 py-4 text-sm font-semibold">
                            {formatPrice(order.totalAmount)}
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              order.status === 'COMPLETED'
                                ? 'bg-green-100 text-green-800'
                                : order.status === 'CANCELLED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.status === 'COMPLETED' ? 'Completada' : order.status === 'CANCELLED' ? 'Cancelada' : 'Pendiente'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm">
                            <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                              order.paymentStatus === 'AUTHORIZED'
                                ? 'bg-green-100 text-green-800'
                                : order.paymentStatus === 'REJECTED'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-yellow-100 text-yellow-800'
                            }`}>
                              {order.paymentStatus === 'AUTHORIZED' ? 'Autorizado' : order.paymentStatus === 'REJECTED' ? 'Rechazado' : 'Pendiente'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-6 text-center">
                  <p className="text-gray-600">No tienes órdenes aún</p>
                </div>
              )}
            </div>
          )}

          {tab === 'addresses' && (
            <div>
              {/* Botón para agregar nueva dirección */}
              {!showAddressForm && (
                <div className="mb-6">
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
                  >
                    + Agregar Nueva Dirección
                  </button>
                </div>
              )}

              {/* Formulario de dirección */}
              {showAddressForm && (
                <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
                  <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">
                      {editingAddress ? 'Editar Dirección' : 'Nueva Dirección'}
                    </h2>
                    <button
                      onClick={handleCancelAddressForm}
                      className="text-gray-600 hover:text-gray-900"
                    >
                      ✕
                    </button>
                  </div>
                  <AddressForm
                    address={editingAddress || undefined}
                    onSubmit={handleAddressSubmit}
                    isLoading={createAddressMutation.isPending || updateAddressMutation.isPending}
                  />
                </div>
              )}

              {/* Lista de direcciones */}
              <div className="space-y-4">
                {isLoadingAddresses ? (
                  <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
                    <p>Cargando direcciones...</p>
                  </div>
                ) : addresses.length > 0 ? (
                  addresses.map((address) => (
                    <div
                      key={address.id}
                      className="bg-white rounded-lg border border-gray-200 p-6"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">
                              {address.addressType === 'HOME' ? 'Casa' : 'Trabajo'}
                            </h3>
                            {address.isDefault && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded">
                                Predeterminada
                              </span>
                            )}
                          </div>
                          <p className="text-gray-700">{address.streetAddress}</p>
                          {address.apartmentNumber && (
                            <p className="text-gray-600 text-sm">
                              Apto/Suite: {address.apartmentNumber}
                            </p>
                          )}
                          <p className="text-gray-700">
                            {address.city}, {address.state && `${address.state}, `}
                            {address.country}
                          </p>
                          {address.postalCode && (
                            <p className="text-gray-600">CP: {address.postalCode}</p>
                          )}
                          {address.phone && (
                            <p className="text-gray-600">Tel: {address.phone}</p>
                          )}
                          {address.instructions && (
                            <p className="text-gray-500 text-sm mt-2">
                              <span className="font-medium">Instrucciones:</span>{' '}
                              {address.instructions}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col gap-2 ml-4">
                          {!address.isDefault && (
                            <button
                              onClick={() => handleSetDefaultAddress(address.id)}
                              disabled={setDefaultAddressMutation.isPending}
                              className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition disabled:bg-gray-50"
                            >
                              Marcar como predeterminada
                            </button>
                          )}
                          <button
                            onClick={() => handleEditAddress(address)}
                            className="px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition"
                          >
                            Editar
                          </button>
                          <button
                            onClick={() => handleDeleteAddress(address.id)}
                            disabled={deleteAddressMutation.isPending}
                            className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200 transition disabled:bg-red-50"
                          >
                            Eliminar
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-lg border border-gray-200 p-6 text-center">
                    <p className="text-gray-600">No tienes direcciones guardadas</p>
                    <button
                      onClick={() => setShowAddressForm(true)}
                      className="mt-4 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
                    >
                      Agregar Primera Dirección
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function ProfilePage() {
  return (
    <ProtectedRoute>
      <ProfilePageContent />
    </ProtectedRoute>
  )
}
