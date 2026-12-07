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

export const AKSI_LABELS: Record<string, string> = {
  create: 'Tambah',
  update: 'Ubah',
  delete: 'Hapus',
  login: 'Masuk',
  logout: 'Keluar',
  login_gagal: 'Gagal Masuk',
  register: 'Daftar',
  reset_password: 'Reset Password',
  ganti_password: 'Ganti Password',
  verify_email: 'Verifikasi Email',
  approve: 'Setujui',
  reject: 'Tolak',
  cancel: 'Batalkan',
  return: 'Kembalikan',
}

export const MODUL_LABELS: Record<string, string> = {
  users: 'Pengguna',
  kategori: 'Kategori',
  alat: 'Alat',
  peminjaman: 'Peminjaman',
  pengembalian: 'Pengembalian',
}
