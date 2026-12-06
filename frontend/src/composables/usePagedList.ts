import { ref, watch, onMounted, type Ref } from 'vue'

export interface UsePagedListOptions<F extends Record<string, unknown>> {
  initialFilters?: F
  debounceMs?: number
}

export function usePagedList<T, F extends Record<string, unknown> = Record<string, unknown>>(
  fetcher: (params: F & { q?: string }) => Promise<{ data: T[] }>,
  options: UsePagedListOptions<F> = {}
) {
  const items: Ref<T[]> = ref([])
  const loading = ref(false)
  const error: Ref<Error | null> = ref(null)
  const filters = ref({
    q: '',
    ...(options.initialFilters ?? {}),
  }) as Ref<F & { q?: string }>

  let debounceTimeout: ReturnType<typeof setTimeout> | null = null
  let requestCounter = 0

  async function reload(): Promise<void> {
    const currentRequest = ++requestCounter
    loading.value = true
    error.value = null

    try {
      const cleanParams = Object.fromEntries(
        Object.entries(filters.value).filter(([_, v]) => v !== '' && v !== undefined && v !== null)
      ) as F & { q?: string }

      const result = await fetcher(cleanParams)
      
      if (currentRequest === requestCounter) {
        items.value = result.data
      }
    } catch (e) {
      if (currentRequest === requestCounter) {
        error.value = e instanceof Error ? e : new Error('Unknown error')
        items.value = []
      }
    } finally {
      if (currentRequest === requestCounter) {
        loading.value = false
      }
    }
  }

  function resetFilters(): void {
    filters.value = {
      q: '',
      ...(options.initialFilters ?? {}),
    } as F & { q?: string }
  }

  watch(
    filters,
    () => {
      if (debounceTimeout) {
        clearTimeout(debounceTimeout)
      }

      const shouldDebounce = filters.value.q !== undefined && filters.value.q !== ''
      
      if (shouldDebounce) {
        debounceTimeout = setTimeout(() => {
          reload()
        }, options.debounceMs ?? 300)
      } else {
        reload()
      }
    },
    { deep: true }
  )

  onMounted(() => {
    reload()
  })

  return {
    items,
    loading,
    error,
    filters,
    reload,
    resetFilters,
  }
}
