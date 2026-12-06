export type Role = 'admin' | 'petugas' | 'peminjam'

export type StatusPeminjaman = 'diajukan' | 'disetujui' | 'ditolak' | 'dipinjam' | 'selesai' | 'dibatalkan'

export type KondisiAlat = 'baik' | 'rusak_ringan' | 'rusak_berat'

export type KondisiKembali = KondisiAlat | 'hilang'

export interface PaginationMeta {
  current_page: number
  from: number | null
  last_page: number
  path: string
  per_page: number
  to: number | null
  total: number
}

export interface PaginationLinks {
  first: string | null
  last: string | null
  prev: string | null
  next: string | null
}

export interface Paginated<T> {
  data: T[]
  meta: PaginationMeta
  links: PaginationLinks
}

export type ValidationErrors = Record<string, string[]>

export interface PagedParams {
  page?: number
  per_page?: number
  q?: string
}

export interface Kategori {
  id: number
  nama: string
  deskripsi: string | null
  alat_count?: number
}

export interface KategoriPayload {
  nama: string
  deskripsi?: string
}

// TODO: User interface
// TODO: Alat interface
// TODO: Peminjaman interface
// TODO: ItemPeminjaman interface
// TODO: Pengembalian interface
// TODO: ItemPengembalian interface
// TODO: LogAktivitas interface

