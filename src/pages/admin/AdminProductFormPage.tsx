import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useProduct } from '@/hooks/useProducts'
import { useCategories } from '@/hooks/useProducts'
import { useCreateProduct, useUpdateProduct, useUploadProductImages, useDeleteProductImage } from '@/hooks/useAdminProducts'
import { ImageUploader } from '@/components/admin/ImageUploader'

const productSchema = z.object({
  name: z.string().min(3, 'Mínimo 3 caracteres'),
  description: z.string().min(10, 'Mínimo 10 caracteres'),
  sku: z.string().min(1, 'SKU requerido'),
  price: z.number().min(0, 'Precio debe ser positivo'),
  stock: z.number().int().min(0, 'Stock debe ser positivo'),
  active: z.boolean(),
  categoryIds: z.array(z.string()).min(1, 'Selecciona al menos una categoría'),
})

type ProductFormData = z.infer<typeof productSchema>

export function AdminProductFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEditing = !!id

  const { data: product, isLoading: isLoadingProduct } = useProduct(id || '')
  const { data: categories = [], isLoading: isLoadingCategories } = useCategories()
  const createProduct = useCreateProduct()
  const updateProduct = useUpdateProduct()
  const uploadImages = useUploadProductImages()
  const deleteImage = useDeleteProductImage()

  const [images, setImages] = useState<string[]>([])
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [mainImageFile, setMainImageFile] = useState<File | null>(null)
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    control,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      active: true,
      categoryIds: [],
    },
  })

  useEffect(() => {
    if (product && isEditing) {
      setValue('name', product.name)
      setValue('description', product.description)
      setValue('sku', product.sku)
      setValue('price', product.price)
      setValue('stock', product.stock)
      setValue('active', product.active)
      const catIds = product.categories.map((c) => String(c.id))
      setValue('categoryIds', catIds)
      setSelectedCategoryIds(catIds)
      setImages([product.mainImage, ...(product.images || [])])
    }
  }, [product, isEditing, setValue])

  const onSubmit = async (data: ProductFormData) => {
    console.log('🔍 Form submitted:', data)
    console.log('🖼️ Main image file:', mainImageFile)
    console.log('🖼️ Additional image files:', imageFiles)
    
    try {
      if (isEditing && id) {
        await updateProduct.mutateAsync({ id, data })
        navigate('/admin/products')
      } else {
        // Send all data including files in one request
        const createData = {
          ...data,
          mainImage: mainImageFile || undefined,
          images: imageFiles.length > 0 ? imageFiles : undefined,
        }
        
        console.log('📦 Data to send:', createData)
        await createProduct.mutateAsync(createData)
        navigate('/admin/products')
      }
    } catch (error) {
      console.error('❌ Error submitting form:', error)
    }
  }

  const handleUploadImages = async (files: File[]) => {
    if (!isEditing || !id) {
      // For new products, store File objects and create preview URLs
      const urls = await Promise.all(
        files.map((file) => {
          return new Promise<string>((resolve) => {
            const reader = new FileReader()
            reader.onloadend = () => resolve(reader.result as string)
            reader.readAsDataURL(file)
          })
        })
      )
      
      // Set the first image as mainImage if not already set
      if (!mainImageFile && files.length > 0) {
        setMainImageFile(files[0])
        setImageFiles([...imageFiles, ...files.slice(1)])
        setImages([...images, ...urls])
      } else {
        setImageFiles([...imageFiles, ...files])
        setImages([...images, ...urls])
      }
    } else {
      await uploadImages.mutateAsync({ id, files })
    }
  }

  const handleRemoveImage = async (imageUrl: string) => {
    if (isEditing && id) {
      await deleteImage.mutateAsync({ id, imageUrl })
    } else {
      const imageIndex = images.indexOf(imageUrl)
      setImages(images.filter((img) => img !== imageUrl))
      
      // Remove corresponding File object
      if (imageIndex === 0 && mainImageFile) {
        // Removing main image
        setMainImageFile(null)
      } else if (imageIndex > 0) {
        // Removing from additional images
        const fileIndex = imageIndex - 1
        setImageFiles(imageFiles.filter((_, idx) => idx !== fileIndex))
      }
    }
  }

  const handleCategoryToggle = (categoryId: string) => {
    // Ensure categoryId is a string
    const idAsString = String(categoryId)
    
    const newIds = selectedCategoryIds.includes(idAsString)
      ? selectedCategoryIds.filter((id) => id !== idAsString)
      : [...selectedCategoryIds, idAsString]

    console.log('🏷️ Category toggled. New IDs:', newIds)
    setSelectedCategoryIds(newIds)
    setValue('categoryIds', newIds, { shouldValidate: true })
  }

  if (isLoadingCategories || (isEditing && isLoadingProduct)) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-4">
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Editar Producto' : 'Crear Producto'}
          </h1>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-200 rounded w-full"></div>
            <div className="h-20 bg-gray-200 rounded w-full"></div>
            <div className="h-10 bg-gray-200 rounded w-full"></div>
          </div>
          <p className="text-center text-gray-600 mt-4">Cargando formulario...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate('/admin/products')}
          className="p-2 hover:bg-gray-100 rounded-lg transition"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {isEditing ? 'Editar Producto' : 'Crear Producto'}
        </h1>
      </div>

      <form onSubmit={(e) => {
        console.log('🔴 Form submit event triggered')
        console.log('📋 Form errors:', errors)
        console.log('🔍 CategoryIds error detail:', errors.categoryIds)
        console.log('📊 Form is valid:', Object.keys(errors).length === 0)
        handleSubmit(onSubmit)(e)
      }} className="bg-white rounded-lg shadow p-6 space-y-6">
        {/* Nombre */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Nombre *</label>
          <input
            type="text"
            {...register('name')}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}
        </div>

        {/* Descripción */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Descripción *</label>
          <textarea
            {...register('description')}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          {errors.description && <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>}
        </div>

        {/* SKU, Precio, Stock */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">SKU *</label>
            <input
              type="text"
              {...register('sku')}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {errors.sku && <p className="text-red-600 text-sm mt-1">{errors.sku.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Precio *</label>
            <input
              type="number"
              step="0.01"
              {...register('price', { valueAsNumber: true })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {errors.price && <p className="text-red-600 text-sm mt-1">{errors.price.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Stock *</label>
            <input
              type="number"
              {...register('stock', { valueAsNumber: true })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            {errors.stock && <p className="text-red-600 text-sm mt-1">{errors.stock.message}</p>}
          </div>
        </div>

        {/* Categorías */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categorías * ({selectedCategoryIds.length} seleccionadas)
          </label>
          {categories.length > 0 ? (
            <Controller
              name="categoryIds"
              control={control}
              render={() => (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {categories.map((category) => {
                    const categoryIdStr = String(category.id)
                    const isSelected = selectedCategoryIds.includes(categoryIdStr)
                    
                    return (
                      <label
                        key={category.id}
                        className={`flex items-center gap-2 p-2 border rounded cursor-pointer transition ${
                          isSelected
                            ? 'bg-blue-50 border-blue-500'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleCategoryToggle(categoryIdStr)}
                          className="rounded text-blue-600 focus:ring-blue-600"
                        />
                        <span className="text-sm">{category.name}</span>
                      </label>
                    )
                  })}
                </div>
              )}
            />
          ) : (
            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-yellow-800 text-sm">
                No hay categorías disponibles. Por favor, crea al menos una categoría antes de crear un producto.
              </p>
              <button
                type="button"
                onClick={() => navigate('/admin/categories')}
                className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Ir a Categorías →
              </button>
            </div>
          )}
          {errors.categoryIds && <p className="text-red-600 text-sm mt-1">{errors.categoryIds.message}</p>}
        </div>

        {/* Estado activo */}
        <div className="flex items-center gap-2">
          <input
            type="checkbox"
            {...register('active')}
            className="rounded text-blue-600 focus:ring-blue-600"
          />
          <label className="text-sm font-medium text-gray-700">Producto activo</label>
        </div>

        {/* Botones */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
          >
            Cancelar
          </button>
          <button
            type="submit"
            onClick={() => console.log('🔵 Submit button clicked')}
            disabled={createProduct.isPending || updateProduct.isPending}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {createProduct.isPending || updateProduct.isPending
              ? 'Guardando...'
              : isEditing
              ? 'Actualizar'
              : 'Crear'}
          </button>
        </div>
      </form>

      {/* Sección de imágenes - Separada del formulario */}
      {(!isEditing || (isEditing && product)) && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Imágenes del Producto</h2>
          <p className="text-sm text-gray-600 mb-4">
            {isEditing 
              ? 'Gestiona las imágenes de este producto. Los cambios se guardan automáticamente.'
              : 'Agrega imágenes que se subirán cuando crees el producto.'}
          </p>
          <ImageUploader
            images={isEditing && product ? [product.mainImage, ...(product.images || [])].filter(Boolean) : images}
            onUpload={handleUploadImages}
            onRemove={handleRemoveImage}
            isUploading={uploadImages.isPending || deleteImage.isPending}
          />
        </div>
      )}
    </div>
  )
}
