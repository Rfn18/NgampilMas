import { toast } from 'vue-sonner'
import { http, ensureCsrf, isAxiosApiError, getErrorMessage } from './http'
import type { AxiosError } from 'axios'

let setupCalled = false

export function setupHttp(opts: { onUnauthorized: () => void }): void {
  if (setupCalled) return
  setupCalled = true

  http.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      if (!isAxiosApiError(error)) {
        toast.error('Tidak dapat terhubung ke server', { id: 'network-error' })
        return Promise.reject(error)
      }

      const status = error.response?.status

      if (status === 401) {
        if (!error.config?.skipAuthRedirect) {
          opts.onUnauthorized()
        }
      } else if (status === 419) {
        if (!error.config?._retried) {
          error.config!._retried = true
          await ensureCsrf()
          return http.request(error.config!)
        }
      } else if (status === 403) {
        toast.error(getErrorMessage(error, 'Akses ditolak'), { id: 'forbidden-error' })
      } else if (status === 422) {
        // Validation errors handled by useFormErrors
      } else if (status === 429) {
        toast.error(getErrorMessage(error, 'Terlalu banyak permintaan'), { id: 'rate-limit-error' })
      } else if (status && status >= 500) {
        toast.error('Terjadi kesalahan pada server', { id: 'server-error' })
      } else if (error.code === 'ERR_NETWORK') {
        toast.error('Tidak dapat terhubung ke server', { id: 'network-error' })
      }

      return Promise.reject(error)
    }
  )
}
