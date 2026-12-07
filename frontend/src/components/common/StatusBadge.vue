<script setup lang="ts">
import { Badge } from '@/components/ui/badge'

type Variant = 'default' | 'secondary' | 'destructive' | 'outline'

const props = defineProps<{
  value: string | boolean
  type?: 'role' | 'status' | 'kondisi' | 'active'
}>()

interface StatusMapping {
  label: string
  variant: Variant
}

const mappings: Record<string, Record<string, StatusMapping>> = {
  role: {
    admin: { label: 'Admin', variant: 'default' },
    petugas: { label: 'Petugas', variant: 'secondary' },
    peminjam: { label: 'Peminjam', variant: 'outline' },
  },
  active: {
    true: { label: 'Aktif', variant: 'default' },
    false: { label: 'Nonaktif', variant: 'destructive' },
  },
  status: {
    diajukan: { label: 'Diajukan', variant: 'secondary' },
    disetujui: { label: 'Disetujui', variant: 'default' },
    ditolak: { label: 'Ditolak', variant: 'destructive' },
    dipinjam: { label: 'Dipinjam', variant: 'default' },
    selesai: { label: 'Selesai', variant: 'outline' },
    dibatalkan: { label: 'Dibatalkan', variant: 'outline' },
  },
  kondisi: {
    baik: { label: 'Baik', variant: 'default' },
    rusak_ringan: { label: 'Rusak Ringan', variant: 'secondary' },
    rusak_berat: { label: 'Rusak Berat', variant: 'destructive' },
    hilang: { label: 'Hilang', variant: 'destructive' },
  },
}

const type = props.type || 'status'
const key = String(props.value)
const mapping = mappings[type]?.[key] || { label: key, variant: 'outline' as Variant }
</script>

<template>
  <Badge :variant="mapping.variant">
    {{ mapping.label }}
  </Badge>
</template>
