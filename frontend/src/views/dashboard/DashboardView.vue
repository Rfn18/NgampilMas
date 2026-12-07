<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  ClipboardList,
  ClipboardCheck,
  Activity,
  Undo2,
  Package,
  AlertCircle,
  TrendingUp,
} from 'lucide-vue-next'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { useAuthStore } from '@/stores/auth'
import { getPeminjaman } from '@/api/peminjaman'
import { getAlat } from '@/api/alat'
import type { Peminjaman, Alat } from '@/types'
import { formatDate } from '@/lib/format'

const auth = useAuthStore()
const router = useRouter()

const loading = ref(true)
const stats = ref({
  peminjaman_diajukan: 0,
  peminjaman_dipinjam: 0,
  peminjaman_terlambat: 0,
  peminjaman_saya: 0,
  alat_tersedia: 0,
  alat_dipinjam: 0,
})

const recentPeminjaman = ref<Peminjaman[]>([])
const alatStokRendah = ref<Alat[]>([])

const columns: DataTableColumn[] = [
  { key: 'kode', label: 'Kode' },
  { key: 'peminjam', label: 'Peminjam' },
  { key: 'tanggal_pinjam', label: 'Tgl Pinjam' },
  { key: 'status', label: 'Status' },
]

const columnAlat: DataTableColumn[] = [
  { key: 'nama', label: 'Nama Alat' },
  { key: 'stok', label: 'Stok' },
]

const isAdmin = computed(() => auth.user?.role === 'admin')
const isPetugas = computed(() => auth.user?.role === 'petugas' || auth.user?.role === 'admin')
const isPeminjam = computed(() => auth.user?.role === 'peminjam')

async function loadDashboard() {
  loading.value = true
  try {
    if (isPetugas.value) {
      // Load stats untuk petugas/admin
      const [diajukan, dipinjam, terlambat] = await Promise.all([
        getPeminjaman({ status: 'diajukan', per_page: 1 }),
        getPeminjaman({ status: 'dipinjam', per_page: 1 }),
        getPeminjaman({ status: 'dipinjam', terlambat: true, per_page: 1 }),
      ])
      stats.value.peminjaman_diajukan = diajukan.meta.total
      stats.value.peminjaman_dipinjam = dipinjam.meta.total
      stats.value.peminjaman_terlambat = terlambat.meta.total

      // Recent peminjaman
      const recent = await getPeminjaman({ per_page: 5 })
      recentPeminjaman.value = recent.data
    }

    if (isPeminjam.value) {
      // Load stats peminjam
      const myPeminjaman = await getPeminjaman({ per_page: 5 })
      stats.value.peminjaman_saya = myPeminjaman.meta.total
      recentPeminjaman.value = myPeminjaman.data
    }

    if (isAdmin.value) {
      // Load alat stok rendah
      const alat = await getAlat({ per_page: 100 })
      alatStokRendah.value = alat.data
        .filter((a) => a.stok_tersedia < 3 && a.stok_tersedia > 0)
        .slice(0, 5)
      
      stats.value.alat_tersedia = alat.data.filter((a) => a.stok_tersedia > 0).length
      stats.value.alat_dipinjam = alat.data.filter((a) => a.stok_tersedia < a.stok_total).length
    }
  } catch (err) {
    console.error('Failed to load dashboard:', err)
  } finally {
    loading.value = false
  }
}

function viewDetail(id: number) {
  router.push({ name: 'peminjaman.detail', params: { id } })
}

onMounted(loadDashboard)
</script>

<template>
  <div class="mx-auto w-full max-w-7xl space-y-4 sm:space-y-8">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="space-y-1 sm:space-y-2">
        <h1
          class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none"
        >
          Dashboard
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Selamat datang, {{ auth.user?.nama }}
        </p>
      </div>
    </header>

    <div v-if="loading" class="flex justify-center py-24">
      <div class="text-center">
        <div class="mx-auto size-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
        <p class="mt-4 text-sm text-muted-foreground">Memuat data...</p>
      </div>
    </div>

    <div v-else class="space-y-6">
      <!-- Stats Cards -->
      <div v-if="isPetugas" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Pengajuan Baru</CardTitle>
            <ClipboardCheck class="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.peminjaman_diajukan }}</div>
            <p class="text-xs text-muted-foreground">Menunggu persetujuan</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Sedang Dipinjam</CardTitle>
            <Activity class="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.peminjaman_dipinjam }}</div>
            <p class="text-xs text-muted-foreground">Peminjaman aktif</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Terlambat</CardTitle>
            <AlertCircle class="size-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold text-destructive">{{ stats.peminjaman_terlambat }}</div>
            <p class="text-xs text-muted-foreground">Melewati jatuh tempo</p>
          </CardContent>
        </Card>
      </div>

      <div v-if="isPeminjam" class="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Peminjaman Saya</CardTitle>
            <ClipboardList class="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.peminjaman_saya }}</div>
            <p class="text-xs text-muted-foreground">Total peminjaman</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Katalog Alat</CardTitle>
            <Package class="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Button @click="router.push({ name: 'alat.katalog' })" variant="outline" size="sm" class="mt-2">
              Lihat Katalog
            </Button>
          </CardContent>
        </Card>
      </div>

      <div v-if="isAdmin" class="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Alat Tersedia</CardTitle>
            <Package class="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.alat_tersedia }}</div>
            <p class="text-xs text-muted-foreground">Siap dipinjam</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle class="text-sm font-medium">Alat Dipinjam</CardTitle>
            <TrendingUp class="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div class="text-2xl font-bold">{{ stats.alat_dipinjam }}</div>
            <p class="text-xs text-muted-foreground">Sedang digunakan</p>
          </CardContent>
        </Card>
      </div>

      <!-- Recent Activity -->
      <Card>
        <CardHeader>
          <CardTitle>Peminjaman Terbaru</CardTitle>
          <CardDescription>5 peminjaman terakhir</CardDescription>
        </CardHeader>
        <CardContent>
          <div v-if="recentPeminjaman.length === 0" class="py-8 text-center text-sm text-muted-foreground">
            Belum ada peminjaman
          </div>
          <div v-else class="scrollbar-modern overflow-x-auto">
            <DataTable :columns="columns" :rows="recentPeminjaman" :loading="false">
              <template #cell-kode="{ row }">
                <Button
                  variant="link"
                  size="sm"
                  @click="viewDetail((row as Peminjaman).id)"
                  class="h-auto p-0 text-[13px] font-medium tracking-tight sm:text-sm"
                >
                  {{ (row as Peminjaman).kode }}
                </Button>
              </template>

              <template #cell-peminjam="{ row }">
                <span class="text-[13px] text-muted-foreground sm:text-sm">
                  {{ (row as Peminjaman).peminjam?.nama || '-' }}
                </span>
              </template>

              <template #cell-tanggal_pinjam="{ row }">
                <span class="text-xs tabular-nums text-muted-foreground sm:text-[13px]">
                  {{ formatDate((row as Peminjaman).tanggal_pinjam) }}
                </span>
              </template>

              <template #cell-status="{ row }">
                <StatusBadge :value="(row as Peminjaman).status" type="status" />
              </template>
            </DataTable>
          </div>
        </CardContent>
      </Card>

      <!-- Alat Stok Rendah (Admin only) -->
      <Card v-if="isAdmin && alatStokRendah.length > 0">
        <CardHeader>
          <CardTitle>Alat Stok Rendah</CardTitle>
          <CardDescription>Alat dengan stok tersedia kurang dari 3 unit</CardDescription>
        </CardHeader>
        <CardContent>
          <div class="scrollbar-modern overflow-x-auto">
            <DataTable :columns="columnAlat" :rows="alatStokRendah" :loading="false">
              <template #cell-nama="{ row }">
                <div class="flex flex-col gap-0.5">
                  <span class="text-[13px] font-medium text-foreground sm:text-sm">
                    {{ (row as Alat).nama }}
                  </span>
                  <span class="text-xs text-muted-foreground">
                    {{ (row as Alat).kode }}
                  </span>
                </div>
              </template>

              <template #cell-stok="{ row }">
                <span class="text-[13px] font-medium text-destructive sm:text-sm">
                  {{ (row as Alat).stok_tersedia }} / {{ (row as Alat).stok_total }}
                </span>
              </template>
            </DataTable>
          </div>
        </CardContent>
      </Card>

      <!-- Quick Actions -->
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Button
          v-if="isPetugas"
          @click="router.push({ name: 'petugas.pengajuan' })"
          variant="outline"
          class="h-auto justify-start gap-3 p-4"
        >
          <ClipboardCheck class="size-5" />
          <div class="text-left">
            <div class="font-medium">Pengajuan</div>
            <div class="text-xs text-muted-foreground">Proses peminjaman baru</div>
          </div>
        </Button>

        <Button
          v-if="isPetugas"
          @click="router.push({ name: 'petugas.pemantauan' })"
          variant="outline"
          class="h-auto justify-start gap-3 p-4"
        >
          <Activity class="size-5" />
          <div class="text-left">
            <div class="font-medium">Pemantauan</div>
            <div class="text-xs text-muted-foreground">Monitor peminjaman aktif</div>
          </div>
        </Button>

        <Button
          v-if="isPetugas"
          @click="router.push({ name: 'pengembalian.list' })"
          variant="outline"
          class="h-auto justify-start gap-3 p-4"
        >
          <Undo2 class="size-5" />
          <div class="text-left">
            <div class="font-medium">Pengembalian</div>
            <div class="text-xs text-muted-foreground">Proses pengembalian alat</div>
          </div>
        </Button>

        <Button
          v-if="isPeminjam"
          @click="router.push({ name: 'alat.katalog' })"
          variant="outline"
          class="h-auto justify-start gap-3 p-4"
        >
          <Package class="size-5" />
          <div class="text-left">
            <div class="font-medium">Katalog Alat</div>
            <div class="text-xs text-muted-foreground">Lihat alat tersedia</div>
          </div>
        </Button>

        <Button
          v-if="isPeminjam"
          @click="router.push({ name: 'peminjaman.create' })"
          variant="outline"
          class="h-auto justify-start gap-3 p-4"
        >
          <ClipboardList class="size-5" />
          <div class="text-left">
            <div class="font-medium">Ajukan Peminjaman</div>
            <div class="text-xs text-muted-foreground">Buat pengajuan baru</div>
          </div>
        </Button>
      </div>
    </div>
  </div>
</template>
