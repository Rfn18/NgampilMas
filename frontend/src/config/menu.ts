import type { Component } from 'vue'
import {
  Activity,
  BarChart3,
  ClipboardCheck,
  ClipboardList,
  LayoutDashboard,
  Package,
  ScrollText,
  Tags,
  Undo2,
  UserRound,
  Users,
  Wrench,
} from 'lucide-vue-next'
import type { Role } from '@/types'

export interface MenuItem {
  label: string
  to: string
  icon: Component
  /** Jika kosong, menu tampil untuk semua role yang sudah login */
  roles?: Role[]
}

export interface MenuGroup {
  label: string
  items: MenuItem[]
}

export const menuGroups: MenuGroup[] = [
  {
    label: 'Utama',
    items: [
      { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Profil', to: '/profil', icon: UserRound },
    ],
  },
  {
    label: 'Peminjaman',
    items: [
      { label: 'Katalog Alat', to: '/alat', icon: Wrench, roles: ['peminjam'] },
      { label: 'Peminjaman', to: '/peminjaman', icon: ClipboardList },
      {
        label: 'Pengajuan',
        to: '/pengajuan',
        icon: ClipboardCheck,
        roles: ['petugas', 'admin'],
      },
      { label: 'Pemantauan', to: '/pemantauan', icon: Activity, roles: ['petugas', 'admin'] },
      { label: 'Pengembalian', to: '/pengembalian', icon: Undo2, roles: ['petugas', 'admin'] },
      { label: 'Laporan', to: '/laporan', icon: BarChart3, roles: ['petugas', 'admin'] },
    ],
  },
  {
    label: 'Master Data',
    items: [
      { label: 'Kategori', to: '/admin/kategori', icon: Tags, roles: ['admin'] },
      { label: 'Alat', to: '/admin/alat', icon: Package, roles: ['admin'] },
    ],
  },
  {
    label: 'Sistem',
    items: [
      { label: 'Pengguna', to: '/admin/users', icon: Users, roles: ['admin'] },
      { label: 'Log Aktivitas', to: '/admin/log-aktivitas', icon: ScrollText, roles: ['admin'] },
    ],
  },
]

/** Saring menu sesuai role; grup kosong dibuang */
export function menuForRole(role: Role | undefined): MenuGroup[] {
  return menuGroups
    .map((group) => ({
      label: group.label,
      items: group.items.filter((item) => !item.roles || (role ? item.roles.includes(role) : false)),
    }))
    .filter((group) => group.items.length > 0)
}
