import { ref, reactive, watch, onMounted, type Ref } from 'vue'
import type { PaginationMeta } from '@/types'

export interface UsePagedListOptions<F extends Record<string, unknown>> {
  initialFilters?: F
  debounceMs?: number
  perPage?: number
}

type FiltersShape<F extends Record<string, unknown>> = F & { q?: string }

export function usePagedList<T, F extends Record<string, unknown> = Record<string, unknown>>(
  fetcher: (params: FiltersShape<F> & { page?: number; per_page?: number }) => Promise<{
    data: T[]
    meta?: PaginationMeta
  }>,
  options: UsePagedListOptions<F> = {}
) {
  const items: Ref<T[]> = ref([])
  const meta: Ref<PaginationMeta | undefined> = ref(undefined)
  const loading = ref(false)
  const error: Ref<Error | null> = ref(null)
  const page = ref(1)
  const perPage = ref(options.perPage || 15)

  function freshFilters(): FiltersShape<F> {
    return {
      q: '',
      ...(options.initialFilters ?? {}),
    } as FiltersShape<F>
  }

  // reactive (bukan ref) agar `filters.q` konsisten di script maupun template.
  const filters = reactive(freshFilters()) as FiltersShape<F>

  let debounceTimeout: ReturnType<typeof setTimeout> | null = null
  let requestCounter = 0

  async function reload(): Promise<void> {
    const currentRequest = ++requestCounter
    loading.value = true
    error.value = null

    try {
      const cleanParams = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '' && v !== undefined && v !== null)
      ) as FiltersShape<F>

      const result = await fetcher({
        ...cleanParams,
        page: page.value,
        per_page: perPage.value,
      })

      if (currentRequest === requestCounter) {
        items.value = result.data
        meta.value = result.meta
      }
    } catch (e) {
      if (currentRequest === requestCounter) {
        error.value = e instanceof Error ? e : new Error('Unknown error')
        items.value = []
        meta.value = undefined
      }
    } finally {
      if (currentRequest === requestCounter) {
        loading.value = false
      }
    }
  }

  function setPage(newPage: number): void {
    page.value = newPage
    reload()
  }

  function resetFilters(): void {
    const fresh = freshFilters()
    // Hapus key yang tidak ada di set awal
    for (const key of Object.keys(filters)) {
      if (!(key in fresh)) {
        delete (filters as Record<string, unknown>)[key]
      }
    }
    Object.assign(filters, fresh)
    page.value = 1
  }

  watch(
    () => ({ ...filters }),
    () => {
      // Reset ke halaman 1 saat filter berubah
      page.value = 1

      if (debounceTimeout) {
        clearTimeout(debounceTimeout)
      }

      const shouldDebounce = filters.q !== undefined && filters.q !== ''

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
    meta,
    loading,
    error,
    filters,
    page,
    perPage,
    reload,
    setPage,
    resetFilters,
  }
}
