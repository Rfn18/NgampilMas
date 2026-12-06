import type { StatusPeminjaman, KondisiAlat, KondisiKembali } from '@/types'

export const STATUS_PEMINJAMAN_LABELS: Record<StatusPeminjaman, string> = {
  diajukan: 'Diajukan',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
  dipinjam: 'Dipinjam',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
}

export const KONDISI_ALAT_LABELS: Record<KondisiAlat, string> = {
  baik: 'Baik',
  rusak_ringan: 'Rusak Ringan',
  rusak_berat: 'Rusak Berat',
}

export const KONDISI_KEMBALI_LABELS: Record<KondisiKembali, string> = {
  baik: 'Baik',
  rusak_ringan: 'Rusak Ringan',
  rusak_berat: 'Rusak Berat',
  hilang: 'Hilang',
}
