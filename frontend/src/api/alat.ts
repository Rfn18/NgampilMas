import { http } from '@/lib/http'
import type { Alat, AlatPayload, Paginated, PagedParams } from '@/types'

export async function getAlat(params?: PagedParams & { kategori_id?: number }): Promise<Paginated<Alat>> {
  const response = await http.get<Paginated<Alat>>('/alat', { params })
  return response.data
}

export async function getAlatById(id: number): Promise<Alat> {
  const response = await http.get<{ data: Alat }>(`/alat/${id}`)
  return response.data.data
}

export async function createAlat(payload: AlatPayload): Promise<Alat> {
  const formData = new FormData()
  
  formData.append('kategori_id', String(payload.kategori_id))
  formData.append('kode', payload.kode)
  formData.append('nama', payload.nama)
  if (payload.deskripsi) formData.append('deskripsi', payload.deskripsi)
  if (payload.foto) formData.append('foto', payload.foto)
  formData.append('stok_total', String(payload.stok_total))
  if (payload.kondisi) formData.append('kondisi', payload.kondisi)
  if (payload.tarif_denda_per_hari !== undefined) {
    formData.append('tarif_denda_per_hari', String(payload.tarif_denda_per_hari))
  }
  formData.append('is_active', payload.is_active === false ? '0' : '1')

  const response = await http.post<{ data: Alat }>('/alat', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data.data
}

export async function updateAlat(id: number, payload: Partial<AlatPayload>): Promise<Alat> {
  const formData = new FormData()
  
  // Laravel multipart limitation: gunakan POST dengan _method=PUT
  formData.append('_method', 'PUT')
  
  if (payload.kategori_id !== undefined) formData.append('kategori_id', String(payload.kategori_id))
  if (payload.kode) formData.append('kode', payload.kode)
  if (payload.nama) formData.append('nama', payload.nama)
  if (payload.deskripsi !== undefined) formData.append('deskripsi', payload.deskripsi || '')
  if (payload.foto) formData.append('foto', payload.foto)
  if (payload.stok_total !== undefined) formData.append('stok_total', String(payload.stok_total))
  if (payload.kondisi) formData.append('kondisi', payload.kondisi)
  if (payload.tarif_denda_per_hari !== undefined) {
    formData.append('tarif_denda_per_hari', String(payload.tarif_denda_per_hari))
  }
  if (payload.is_active !== undefined) {
    formData.append('is_active', payload.is_active ? '1' : '0')
  }

  const response = await http.post<{ data: Alat }>(`/alat/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data.data
}

export async function deleteAlat(id: number): Promise<void> {
  await http.delete(`/alat/${id}`)
}
