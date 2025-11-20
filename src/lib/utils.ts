import clsx, { type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function formatPrice(price: number | null | undefined): string {
  const safePrice = price ?? 0
  return new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
  }).format(safePrice)
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return 'N/A'
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date
    // Verificar si la fecha es válida
    if (isNaN(dateObj.getTime())) {
      return 'Fecha inválida'
    }
    return new Intl.DateTimeFormat('es-CL', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(dateObj)
  } catch (error) {
    return 'Fecha inválida'
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message
  }
  return 'Ocurrió un error desconocido'
}

/**
 * Construye la URL completa para una imagen
 * Si la URL ya es completa (http/https), la retorna tal cual
 * Si es una ruta parcial, la construye con el base URL del backend
 */
export function getImageUrl(path: string | null | undefined): string | null {
  if (!path) return null

  // Si ya es una URL completa, retornarla tal cual
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }

  // Construir URL completa usando el backend como proxy
  const baseUrl = (import.meta as any).env.VITE_API_BASE_URL || 'http://localhost:3000'

  // Asegurar que path comience con /
  const normalizedPath = path.startsWith('/') ? path : `/${path}`

  return `${baseUrl}${normalizedPath}`
}
