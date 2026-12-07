import { http } from '@/lib/http'
import type {
  Paginated,
  PagedParams,
  Pengembalian,
  PengembalianFilters,
  PengembalianPayload,
} from '@/types'

export interface PengembalianParams extends PagedParams, PengembalianFilters {}

export async function getPengembalian(params?: PengembalianParams) {
  const { data } = await http.get<Paginated<Pengembalian>>('/pengembalian', { params })
  return data
}

export async function createPengembalian(payload: PengembalianPayload) {
  const { data } = await http.post<{ data: Pengembalian[] }>('/pengembalian', payload)
  return data.data
}
