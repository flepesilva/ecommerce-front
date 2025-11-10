/**
 * Normaliza respuestas de la API que pueden ser:
 * - Array directo: [item1, item2, ...]
 * - Objeto paginado: { data: [...], total: 0, skip: 0, take: 10 }
 */

export interface NormalizedData<T> {
  data: T[]
  total: number
}

export function normalizePaginatedResponse<T>(
  response: T[] | { data: T[]; total?: number; [key: string]: any } | undefined
): NormalizedData<T> {
  if (!response) {
    return { data: [], total: 0 }
  }

  if (Array.isArray(response)) {
    return {
      data: response,
      total: response.length,
    }
  }

  if (response && typeof response === 'object' && 'data' in response) {
    return {
      data: (response as any).data || [],
      total: (response as any).total || (response as any).data?.length || 0,
    }
  }

  return { data: [], total: 0 }
}

/**
 * Extrae un array de cualquier respuesta
 */
export function normalizeArray<T>(
  response: T[] | { data: T[]; [key: string]: any } | undefined
): T[] {
  if (!response) return []
  if (Array.isArray(response)) return response
  if (response && typeof response === 'object' && 'data' in response) {
    return (response as any).data || []
  }
  return []
}
