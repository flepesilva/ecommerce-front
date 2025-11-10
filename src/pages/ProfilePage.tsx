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
import { Order } from '@/types'
import { formatPrice, formatDate } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'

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
  const { user, getProfile } = useAuth()
  const [tab, setTab] = useState<'profile' | 'password' | 'orders'>('profile')
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false)
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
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
    if (!file) return

    try {
      setIsUploadingAvatar(true)
      await userService.uploadAvatar(file)
      await getProfile()
      toast.success('Avatar actualizado correctamente')
    } catch {
      toast.error('Error al cargar el avatar')
    } finally {
      setIsUploadingAvatar(false)
    }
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
                    src={user.avatarUrl || 'https://via.placeholder.com/150'}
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
