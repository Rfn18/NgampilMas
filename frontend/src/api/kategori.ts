import { http } from '@/lib/http'
import type { Kategori, KategoriPayload } from '@/types'

export async function getKategori(params?: { q?: string }): Promise<{ data: Kategori[] }> {
  const response = await http.get<{ data: Kategori[] }>('/kategori', { params })
  return response.data
}

export async function createKategori(payload: KategoriPayload): Promise<Kategori> {
  const response = await http.post<{ data: Kategori }>('/kategori', payload)
  return response.data.data
}

export async function updateKategori(id: number, payload: KategoriPayload): Promise<Kategori> {
  const response = await http.put<{ data: Kategori }>(`/kategori/${id}`, payload)
  return response.data.data
}

export async function deleteKategori(id: number): Promise<void> {
  await http.delete(`/kategori/${id}`)
}
