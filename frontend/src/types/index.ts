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

export interface User {
  id: number
  nama: string
  username: string
  email: string
  email_verified_at: string | null
  role: Role
  no_telp: string | null
  alamat: string | null
  is_active: boolean
  last_login_at: string | null
}

export interface UserPayload {
  nama: string
  username: string
  email: string
  password: string
  role: Role
  no_telp?: string
  alamat?: string
  is_active?: boolean
}

export interface Alat {
  id: number
  kode: string
  nama: string
  deskripsi: string | null
  foto_url: string | null
  stok_total: number
  stok_tersedia: number
  kondisi: KondisiAlat
  tarif_denda_per_hari: string
  is_active: boolean
  kategori?: Kategori
}

export interface AlatPayload {
  kategori_id: number
  kode: string
  nama: string
  deskripsi?: string
  foto?: File
  stok_total: number
  kondisi?: KondisiAlat
  tarif_denda_per_hari?: number
  is_active?: boolean
}

export interface LogAktivitas {
  id: number
  aksi: string
  modul: string
  data_id: number | null
  data_lama: Record<string, unknown> | null
  data_baru: Record<string, unknown> | null
  ip_address: string | null
  created_at: string
  user: User | null
}

export interface LogAktivitasFilters {
  modul?: string
  aksi?: string
  user_id?: number
  data_id?: number
  dari?: string
  sampai?: string
}

export interface Peminjaman {
  id: number
  kode: string
  status: StatusPeminjaman
  tanggal_pengajuan: string
  tanggal_pinjam: string
  tanggal_jatuh_tempo: string
  keperluan: string | null
  catatan_petugas: string | null
  disetujui_at: string | null
  is_terlambat: boolean
  peminjam?: User
  petugas?: User
  detail?: DetailPeminjaman[]
}

export interface DetailPeminjaman {
  id: number
  jumlah: number
  jumlah_dikembalikan: number
  sisa: number
  alat?: Alat
  peminjaman?: Peminjaman
  pengembalian?: Pengembalian[]
}

export interface PeminjamanPayload {
  tanggal_pinjam: string
  tanggal_jatuh_tempo: string
  keperluan?: string
  items: Array<{ alat_id: number; jumlah: number }>
}

export interface PeminjamanFilters {
  status?: StatusPeminjaman
  q?: string
  dari?: string
  sampai?: string
  terlambat?: boolean
}

export interface Pengembalian {
  id: number
  tanggal_kembali: string
  jumlah: number
  kondisi: KondisiKembali
  hari_terlambat: number
  tarif_denda_snapshot: string
  total_denda: string
  catatan: string | null
  petugas?: User
  detail_peminjaman?: DetailPeminjaman
}

export interface PengembalianPayload {
  peminjaman_id: number
  tanggal_kembali: string
  items: Array<{
    detail_peminjaman_id: number
    jumlah: number
    kondisi: KondisiKembali
    catatan?: string
  }>
}

export interface PengembalianFilters {
  kondisi?: KondisiKembali
  q?: string
  peminjaman_id?: number
  dari?: string
  sampai?: string
  terlambat?: boolean
  denda?: boolean
}

export interface LaporanPeminjamanParams {
  dari: string
  sampai: string
  status?: StatusPeminjaman
  peminjam_id?: number
}

export interface LaporanPeminjamanResponse {
  data: Peminjaman[]
  ringkasan: {
    periode: { dari: string; sampai: string }
    total: number
    per_status: Record<string, number>
  }
}

export interface LaporanPengembalianParams {
  dari: string
  sampai: string
  peminjam_id?: number
}

export interface LaporanPengembalianResponse {
  data: Pengembalian[]
  ringkasan: {
    periode: { dari: string; sampai: string }
    total_catatan: number
    total_unit: number
    total_denda: string
    catatan_terlambat: number
    per_kondisi: Record<string, number>
  }
}

