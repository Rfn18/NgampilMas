import { defineStore } from 'pinia'
import { ref } from 'vue'
import { http } from '@/lib/http'
import type { User } from '@/types/auth-types'
import type { LoginPayload, RegisterPayload, ForgotPasswordPayload, ResetPasswordPayload } from '@/types/auth-types'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const loading = ref(false)

  async function login(payload: LoginPayload): Promise<void> {
    const response = await http.post<{ data: User }>('/login', payload)
    user.value = response.data.data
  }

  async function register(payload: RegisterPayload): Promise<void> {
    const response = await http.post<{ data: User }>('/register', payload)
    user.value = response.data.data
  }

  async function logout(): Promise<void> {
    await http.post('/logout')
    user.value = null
  }

  async function fetchMe(): Promise<void> {
    try {
      const response = await http.get<{ data: User }>('/me')
      user.value = response.data.data
    } catch {
      user.value = null
    }
  }

  async function forgotPassword(payload: ForgotPasswordPayload): Promise<{ message: string }> {
    const response = await http.post<{ message: string }>('/forgot-password', payload)
    return response.data
  }

  async function resetPassword(payload: ResetPasswordPayload): Promise<{ message: string }> {
    const response = await http.post<{ message: string }>('/reset-password', payload)
    return response.data
  }

  async function verifyEmail(id: number, hash: string, query: Record<string, string>): Promise<{ message: string }> {
    const response = await http.get<{ message: string }>(`/email/verify/${id}/${hash}`, { params: query })
    return response.data
  }

  async function resendVerification(): Promise<{ message: string }> {
    const response = await http.post<{ message: string }>('/email/verification-notification')
    return response.data
  }

  return {
    user,
    loading,
    login,
    register,
    logout,
    fetchMe,
    forgotPassword,
    resetPassword,
    verifyEmail,
    resendVerification,
  }
})
