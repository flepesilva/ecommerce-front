import { useToastStore, ToastType } from '@/stores/toast.store'

export function useToast() {
  const addToast = useToastStore((state) => state.addToast)

  return {
    success: (message: string, duration?: number) => {
      addToast(message, 'success', duration)
    },
    error: (message: string, duration?: number) => {
      addToast(message, 'error', duration)
    },
    warning: (message: string, duration?: number) => {
      addToast(message, 'warning', duration)
    },
    info: (message: string, duration?: number) => {
      addToast(message, 'info', duration)
    },
    custom: (message: string, type: ToastType, duration?: number) => {
      addToast(message, type, duration)
    },
  }
}
