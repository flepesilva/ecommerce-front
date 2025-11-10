import { useState, useCallback } from 'react'
import { Category } from '@/types'
import { debounce } from '@/lib/debounce'

interface FilterSidebarProps {
  categories: Category[]
  onSearchChange: (search: string) => void
  onCategoryChange: (categoryId: string | null) => void
  onPriceChange: (min: number | null, max: number | null) => void
  onStockChange: (inStock: boolean) => void
  loading?: boolean
}

export function FilterSidebar({
  categories,
  onSearchChange,
  onCategoryChange,
  onPriceChange,
  onStockChange,
  loading = false,
}: FilterSidebarProps) {
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [minPrice, setMinPrice] = useState<string>('')
  const [maxPrice, setMaxPrice] = useState<string>('')
  const [inStock, setInStock] = useState(false)

  const debouncedSearch = useCallback(
    debounce((value: string) => onSearchChange(value), 300),
    [onSearchChange]
  )

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value)
    debouncedSearch(e.target.value)
  }

  const handleCategoryChange = (categoryId: string | null) => {
    setSelectedCategory(categoryId)
    onCategoryChange(categoryId)
  }

  const handlePriceChange = () => {
    const min = minPrice ? parseInt(minPrice) : null
    const max = maxPrice ? parseInt(maxPrice) : null
    onPriceChange(min, max)
  }

  const handleStockChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInStock(e.target.checked)
    onStockChange(e.target.checked)
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-4 h-fit">
      <h2 className="text-lg font-bold mb-4">Filtros</h2>

      {/* Búsqueda */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Buscar
        </label>
        <input
          type="text"
          value={search}
          onChange={handleSearchChange}
          placeholder="Nombre del producto..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={loading}
        />
      </div>

      {/* Categorías */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Categorías
        </label>
        <div className="space-y-2">
          <button
            onClick={() => handleCategoryChange(null)}
            className={`block w-full text-left px-3 py-2 rounded-lg transition ${
              selectedCategory === null
                ? 'bg-blue-50 text-blue-700'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
            disabled={loading}
          >
            Todas las categorías
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => handleCategoryChange(category.id)}
              className={`block w-full text-left px-3 py-2 rounded-lg transition ${
                selectedCategory === category.id
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
              disabled={loading}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>

      {/* Rango de Precio */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Rango de Precio
        </label>
        <div className="space-y-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            onBlur={handlePriceChange}
            placeholder="Mín."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            onBlur={handlePriceChange}
            placeholder="Máx."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
        </div>
      </div>

      {/* En Stock */}
      <div className="mb-6">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={inStock}
            onChange={handleStockChange}
            className="rounded"
            disabled={loading}
          />
          <span className="text-sm font-medium text-gray-700">
            Solo productos disponibles
          </span>
        </label>
      </div>
    </div>
  )
}
