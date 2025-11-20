import { useState, useRef } from 'react'
import { getImageUrl } from '@/services/api'

interface ImageUploaderProps {
  images: string[]
  onUpload: (files: File[]) => void
  onRemove: (imageUrl: string) => void
  isUploading?: boolean
  maxImages?: number
}

export function ImageUploader({
  images,
  onUpload,
  onRemove,
  isUploading = false,
  maxImages = 10,
}: ImageUploaderProps) {
  const [dragActive, setDragActive] = useState(false)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter((file) =>
        file.type.startsWith('image/')
      )
      if (files.length > 0) {
        onUpload(files)
      }
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files)
      onUpload(files)
    }
  }

  const openFileDialog = () => {
    inputRef.current?.click()
  }

  const canAddMore = images.length < maxImages

  return (
    <div className="space-y-4">
      {/* Preview de imágenes con zona de upload integrada */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {images.map((image, index) => (
          <div
            key={index}
            className="relative group aspect-square"
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}
          >
            <img
              src={getImageUrl(image)}
              alt={`Imagen ${index + 1}`}
              className="w-full h-full object-cover rounded-lg transition-transform duration-200 group-hover:scale-105"
              onError={(e) => {
                e.currentTarget.src = 'https://via.placeholder.com/200?text=Error'
              }}
            />
            
            {/* Overlay oscuro al hover */}
            <div className={`absolute inset-0 bg-black rounded-lg transition-opacity duration-200 ${
              hoveredIndex === index ? 'opacity-40' : 'opacity-0'
            }`} />
            
            {/* Botón eliminar */}
            <button
              onClick={() => onRemove(image)}
              className={`absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition-all duration-200 ${
                hoveredIndex === index ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
              }`}
              disabled={isUploading}
              type="button"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            {/* Badge de imagen principal */}
            {index === 0 && (
              <div className="absolute bottom-2 left-2 bg-blue-600 text-white text-xs px-3 py-1 rounded-full font-semibold shadow-lg flex items-center gap-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                Principal
              </div>
            )}
            
            {/* Número de orden */}
            <div className="absolute top-2 left-2 bg-gray-900 bg-opacity-75 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold">
              {index + 1}
            </div>
          </div>
        ))}

        {/* Card para agregar más imágenes */}
        {canAddMore && (
          <div
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={openFileDialog}
            className={`aspect-square border-2 border-dashed rounded-lg cursor-pointer transition-all duration-200 flex flex-col items-center justify-center ${
              dragActive
                ? 'border-blue-500 bg-blue-50 scale-105'
                : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
            } ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleChange}
              className="hidden"
              disabled={isUploading}
            />

            <div className={`transition-transform duration-200 ${dragActive ? 'scale-110' : ''}`}>
              <svg
                className="w-10 h-10 mx-auto mb-2 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </div>

            <p className="text-sm font-medium text-gray-600 mb-1">
              {isUploading ? 'Subiendo...' : 'Agregar imagen'}
            </p>
            <p className="text-xs text-gray-500">
              {images.length} / {maxImages}
            </p>
          </div>
        )}
      </div>

      {/* Instrucciones */}
      {images.length === 0 && (
        <div className="text-center py-8 px-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          </svg>
          <p className="text-gray-600 font-medium mb-2">No hay imágenes</p>
          <p className="text-sm text-gray-500">
            Haz clic en el botón <span className="font-semibold">+</span> o arrastra archivos para comenzar
          </p>
        </div>
      )}
    </div>
  )
}
