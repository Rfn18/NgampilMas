import { ref, shallowRef, type Ref } from 'vue'

export interface ConfirmOptions {
  title: string
  description?: string
  confirmText?: string
  cancelText?: string
  destructive?: boolean
}

interface ConfirmState {
  isOpen: boolean
  options: ConfirmOptions
  resolve: (value: boolean) => void
}

const state: Ref<ConfirmState | null> = shallowRef(null)

export function useConfirm() {
  function confirm(options: ConfirmOptions): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      state.value = {
        isOpen: true,
        options: {
          confirmText: 'Konfirmasi',
          cancelText: 'Batal',
          ...options,
        },
        resolve,
      }
    })
  }

  function handleConfirm(): void {
    if (state.value) {
      state.value.resolve(true)
      state.value = null
    }
  }

  function handleCancel(): void {
    if (state.value) {
      state.value.resolve(false)
      state.value = null
    }
  }

  return {
    confirm,
    state,
    handleConfirm,
    handleCancel,
  }
}
