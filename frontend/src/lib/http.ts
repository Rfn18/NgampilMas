import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'

export interface ApiErrorBody {
  message: string
  errors?: Record<string, string[]>
}

declare module 'axios' {
  export interface InternalAxiosRequestConfig {
    skipAuthRedirect?: boolean
    _retried?: boolean
  }
}

export const http = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? ''}/api`,
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
})

export async function ensureCsrf(): Promise<void> {
  await axios.get('/sanctum/csrf-cookie', {
    baseURL: '',
    withCredentials: true,
  })
}

export function isAxiosApiError(e: unknown): e is AxiosError<ApiErrorBody> {
  return axios.isAxiosError(e) && e.response !== undefined
}

export function getErrorMessage(e: unknown, fallback = 'Terjadi kesalahan'): string {
  if (isAxiosApiError(e)) {
    if (e.response?.data?.message) {
      return e.response.data.message
    }
    if (e.code === 'ERR_NETWORK' || e.message.includes('Network Error')) {
      return 'Tidak dapat terhubung ke server'
    }
  }
  if (e instanceof Error) {
    return e.message
  }
  return fallback
}

export function isValidationError(e: unknown): boolean {
  return isAxiosApiError(e) && e.response?.status === 422
}
