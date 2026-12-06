import type { Role } from '@/types'

export interface MenuItem {
  label: string
  to: string
  roles?: Role[]
  icon?: string
}

export const menuItems: MenuItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
  },
  {
    label: 'Profil',
    to: '/profil',
  },
  {
    label: 'Katalog Alat',
    to: '/alat',
    roles: ['peminjam'],
  },
  {
    label: 'Peminjaman Saya',
    to: '/peminjaman',
  },
  {
    label: 'Pengajuan',
    to: '/pengajuan',
    roles: ['petugas', 'admin'],
  },
  {
    label: 'Pemantauan',
    to: '/pemantauan',
    roles: ['petugas', 'admin'],
  },
  {
    label: 'Pengembalian',
    to: '/pengembalian',
    roles: ['petugas', 'admin'],
  },
  {
    label: 'Laporan',
    to: '/laporan',
    roles: ['petugas', 'admin'],
  },
  {
    label: 'Kategori',
    to: '/admin/kategori',
    roles: ['admin'],
  },
  {
    label: 'Alat',
    to: '/admin/alat',
    roles: ['admin'],
  },
  {
    label: 'Pengguna',
    to: '/admin/users',
    roles: ['admin'],
  },
  {
    label: 'Log Aktivitas',
    to: '/admin/log-aktivitas',
    roles: ['admin'],
  },
]
