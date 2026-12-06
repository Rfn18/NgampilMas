import { ref, type Ref } from 'vue'
import type { ValidationErrors } from '@/types'
import { isValidationError, isAxiosApiError } from '@/lib/http'

export function useFormErrors() {
  const errors: Ref<ValidationErrors> = ref({})

  function setFromError(e: unknown): boolean {
    if (isValidationError(e) && isAxiosApiError(e)) {
      errors.value = e.response?.data?.errors ?? {}
      return true
    }
    return false
  }

  function clear(): void {
    errors.value = {}
  }

  function clearField(name: string): void {
    delete errors.value[name]
  }

  function first(name: string): string | undefined {
    const fieldErrors = errors.value[name]
    return fieldErrors?.[0]
  }

  return {
    errors,
    setFromError,
    clear,
    clearField,
    first,
  }
}
