import { http } from '@/lib/http'
import type {
  LaporanPeminjamanParams,
  LaporanPeminjamanResponse,
  LaporanPengembalianParams,
  LaporanPengembalianResponse,
} from '@/types'

export async function getLaporanPeminjaman(params: LaporanPeminjamanParams) {
  const { data } = await http.get<LaporanPeminjamanResponse>('/laporan/peminjaman', { params })
  return data
}

export async function getLaporanPengembalian(params: LaporanPengembalianParams) {
  const { data } = await http.get<LaporanPengembalianResponse>('/laporan/pengembalian', { params })
  return data
}
