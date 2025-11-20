import { Link } from 'react-router-dom'
import { Product } from '@/types'
import { formatPrice, getImageUrl } from '@/lib/utils'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Link to={`/products/${product.id}`} className="group">
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden hover:shadow-lg transition">
        {/* Imagen */}
        <div className="relative overflow-hidden bg-gray-100 h-48">
          <img
            src={getImageUrl(product.mainImage) || 'https://via.placeholder.com/200x200?text=No+Image'}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition"
            onError={(e) => {
              ;(e.target as HTMLImageElement).src = 'https://via.placeholder.com/200x200?text=No+Image'
            }}
          />
          {product.stock === 0 && (
            <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
              <p className="text-white font-bold text-lg">Agotado</p>
            </div>
          )}
        </div>

        {/* Contenido */}
        <div className="p-4">
          <h3 className="font-semibold text-gray-900 line-clamp-2 mb-2">
            {product.name}
          </h3>

          {/* Categorías */}
          {product.categories.length > 0 && (
            <p className="text-xs text-gray-500 mb-2">
              {product.categories.map((cat) => cat.name).join(', ')}
            </p>
          )}

          {/* Descripción */}
          <p className="text-sm text-gray-600 line-clamp-2 mb-3">
            {product.description}
          </p>

          {/* Footer */}
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-blue-600">
              {formatPrice(product.price)}
            </span>
            <span className={`text-xs font-medium px-2 py-1 rounded ${
              product.stock > 0
                ? 'bg-green-100 text-green-800'
                : 'bg-red-100 text-red-800'
            }`}>
              {product.stock > 0 ? `${product.stock} en stock` : 'Agotado'}
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}
