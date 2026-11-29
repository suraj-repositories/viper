export interface AppToastOptions {
  title: string
  description?: string
  duration?: number
}

/**
 * Wrapper composable over Nuxt UI's useToast() with standardized icons and semantic colors.
 */
export function useAppToast() {
  const toast = useToast()

  function success(options: AppToastOptions | string) {
    const opts = typeof options === 'string' ? { title: options } : options
    toast.add({
      title: opts.title,
      description: opts.description,
      icon: 'i-lucide-check-circle-2',
      color: 'success',
      duration: opts.duration ?? 4000,
    })
  }

  function error(options: AppToastOptions | string) {
    const opts = typeof options === 'string' ? { title: options } : options
    toast.add({
      title: opts.title,
      description: opts.description,
      icon: 'i-lucide-alert-circle',
      color: 'error',
      duration: opts.duration ?? 5000,
    })
  }

  function warning(options: AppToastOptions | string) {
    const opts = typeof options === 'string' ? { title: options } : options
    toast.add({
      title: opts.title,
      description: opts.description,
      icon: 'i-lucide-alert-triangle',
      color: 'warning',
      duration: opts.duration ?? 4500,
    })
  }

  function info(options: AppToastOptions | string) {
    const opts = typeof options === 'string' ? { title: options } : options
    toast.add({
      title: opts.title,
      description: opts.description,
      icon: 'i-lucide-info',
      color: 'info',
      duration: opts.duration ?? 4000,
    })
  }

  return {
    success,
    error,
    warning,
    info,
  }
}
