import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useProducts, useCategories } from '@/hooks/useProducts'
import { ProductCard } from '@/components/features/products/ProductCard'
import { FilterSidebar } from '@/components/features/products/FilterSidebar'
import { useToast } from '@/hooks/useToast'

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)
  const [minPrice, setMinPrice] = useState<number | null>(null)
  const [maxPrice, setMaxPrice] = useState<number | null>(null)
  const [inStock, setInStock] = useState(false)
  const [page, setPage] = useState(0)
  const toast = useToast()

  // Leer parámetros de URL al montar el componente
  useEffect(() => {
    const searchParam = searchParams.get('search')
    const categoryParam = searchParams.get('category')
    const minPriceParam = searchParams.get('minPrice')
    const maxPriceParam = searchParams.get('maxPrice')

    if (searchParam) setSearch(searchParam)
    if (categoryParam) setCategoryId(categoryParam)
    if (minPriceParam) setMinPrice(parseInt(minPriceParam))
    if (maxPriceParam) setMaxPrice(parseInt(maxPriceParam))
  }, [])

  const { data: productsData, isLoading: isLoadingProducts, error: productsError } = useProducts({
    search: search || undefined,
    categoryId: categoryId || undefined,
    minPrice: minPrice || undefined,
    maxPrice: maxPrice || undefined,
    inStock: inStock || undefined,
    skip: page * 12,
    take: 12,
  })

  const { data: categoriesData = [], isLoading: isLoadingCategories } = useCategories()

  if (productsError) {
    toast.error('Error al cargar los productos')
  }

  // Manejar ambas estructuras: array directo o objeto paginado
  const products = Array.isArray(productsData) ? productsData : productsData?.data || []
  const total = !Array.isArray(productsData) && productsData?.total ? productsData.total : products.length
  const totalPages = total ? Math.ceil(total / 12) : 0

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="text-3xl font-bold mb-8">Catálogo de Productos</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <FilterSidebar
              categories={categoriesData}
              onSearchChange={setSearch}
              onCategoryChange={setCategoryId}
              onPriceChange={(min, max) => {
                setMinPrice(min)
                setMaxPrice(max)
              }}
              onStockChange={setInStock}
              loading={isLoadingProducts || isLoadingCategories}
            />
          </div>

          {/* Productos */}
          <div className="lg:col-span-3">
            {isLoadingProducts ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-gray-200 rounded-lg h-64 animate-pulse"
                  />
                ))}
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Paginación */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPage(Math.max(0, page - 1))}
                      disabled={page === 0}
                      className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
                    >
                      Anterior
                    </button>
                    <span className="text-gray-600">
                      Página {page + 1} de {totalPages}
                    </span>
                    <button
                      onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                      disabled={page === totalPages - 1}
                      className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
                    >
                      Siguiente
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">No se encontraron productos</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
