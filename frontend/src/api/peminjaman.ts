import { http } from '@/lib/http'
import type {
  Paginated,
  PagedParams,
  Peminjaman,
  PeminjamanFilters,
  PeminjamanPayload,
} from '@/types'

export interface PeminjamanParams extends PagedParams, PeminjamanFilters {}

export async function getPeminjaman(params?: PeminjamanParams) {
  const { data } = await http.get<Paginated<Peminjaman>>('/peminjaman', { params })
  return data
}

export async function getPeminjamanById(id: number) {
  const { data } = await http.get<{ data: Peminjaman }>(`/peminjaman/${id}`)
  return data.data
}

export async function createPeminjaman(payload: PeminjamanPayload) {
  const { data } = await http.post<{ data: Peminjaman }>('/peminjaman', payload)
  return data.data
}

export async function updatePeminjaman(id: number, payload: Partial<PeminjamanPayload>) {
  const { data } = await http.put<{ data: Peminjaman }>(`/peminjaman/${id}`, payload)
  return data.data
}

export async function approvePeminjaman(id: number) {
  const { data } = await http.post<{ data: Peminjaman }>(`/peminjaman/${id}/approve`)
  return data.data
}

export async function rejectPeminjaman(id: number, catatan_petugas: string) {
  const { data } = await http.post<{ data: Peminjaman }>(`/peminjaman/${id}/reject`, {
    catatan_petugas,
  })
  return data.data
}

export async function cancelPeminjaman(id: number) {
  const { data } = await http.post<{ data: Peminjaman }>(`/peminjaman/${id}/cancel`)
  return data.data
}

export async function deletePeminjaman(id: number) {
  await http.delete(`/peminjaman/${id}`)
}
