import { http } from '@/lib/http'
import type { User, UserPayload, Paginated, PagedParams } from '@/types'

export async function getUsers(params?: PagedParams & { role?: string; is_active?: boolean }): Promise<Paginated<User>> {
  const response = await http.get<Paginated<User>>('/users', { params })
  return response.data
}

export async function getUserById(id: number): Promise<User> {
  const response = await http.get<{ data: User }>(`/users/${id}`)
  return response.data.data
}

export async function createUser(payload: UserPayload): Promise<User> {
  const response = await http.post<{ data: User }>('/users', payload)
  return response.data.data
}

export async function updateUser(id: number, payload: Partial<UserPayload>): Promise<User> {
  const response = await http.put<{ data: User }>(`/users/${id}`, payload)
  return response.data.data
}

export async function deleteUser(id: number): Promise<void> {
  await http.delete(`/users/${id}`)
}
