import { useState } from 'react'
import { getImageUrl } from '@/lib/utils'

interface ProductGalleryProps {
  images: string[]
  mainImage: string
  productName: string
}

export function ProductGallery({ images, mainImage, productName }: ProductGalleryProps) {
  const [selectedImage, setSelectedImage] = useState(mainImage)
  const allImages = [mainImage, ...(images || []).filter((img) => img !== mainImage)]

  return (
    <div className="flex flex-col gap-4">
      {/* Imagen Principal */}
      <div className="bg-gray-100 rounded-lg overflow-hidden h-96">
        <img
          src={getImageUrl(selectedImage) || 'https://via.placeholder.com/400x400?text=No+Image'}
          alt={productName}
          className="w-full h-full object-contain"
          onError={(e) => {
            ;(e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x400?text=No+Image'
          }}
        />
      </div>

      {/* Thumbnails */}
      {allImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {allImages.map((image, index) => (
            <button
              key={index}
              onClick={() => setSelectedImage(image)}
              className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition ${
                selectedImage === image
                  ? 'border-blue-500'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <img
                src={getImageUrl(image) || 'https://via.placeholder.com/80x80?text=No+Image'}
                alt={`${productName} ${index + 1}`}
                className="w-full h-full object-cover"
                onError={(e) => {
                  ;(e.target as HTMLImageElement).src = 'https://via.placeholder.com/80x80?text=No+Image'
                }}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
