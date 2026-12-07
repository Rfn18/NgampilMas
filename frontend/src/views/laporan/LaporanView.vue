<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { FileText, Loader2, Download } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { getLaporanPeminjaman, getLaporanPengembalian } from '@/api/laporan'
import type { LaporanPeminjamanResponse, LaporanPengembalianResponse, Peminjaman, Pengembalian } from '@/types'
import { formatDate, formatCurrency } from '@/lib/format'
import { getErrorMessage } from '@/lib/http'
import { STATUS_PEMINJAMAN_LABELS, KONDISI_KEMBALI_LABELS } from '@/constants/status'

const loading = ref(false)
const laporanPeminjaman = ref<LaporanPeminjamanResponse | null>(null)
const laporanPengembalian = ref<LaporanPengembalianResponse | null>(null)

const today = new Date().toISOString().split('T')[0]
const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]

const filters = ref({
  dari: firstDayOfMonth,
  sampai: today,
})

const columnsPeminjaman: DataTableColumn[] = [
  { key: 'kode', label: 'Kode' },
  { key: 'peminjam', label: 'Peminjam' },
  { key: 'tanggal_pinjam', label: 'Tgl Pinjam' },
  { key: 'tanggal_jatuh_tempo', label: 'Jatuh Tempo' },
  { key: 'status', label: 'Status' },
  { key: 'jumlah_alat', label: 'Jumlah Alat' },
]

const columnsPengembalian: DataTableColumn[] = [
  { key: 'kode', label: 'Kode Peminjaman' },
  { key: 'peminjam', label: 'Peminjam' },
  { key: 'alat', label: 'Alat' },
  { key: 'jumlah', label: 'Jumlah' },
  { key: 'tanggal_kembali', label: 'Tgl Kembali' },
  { key: 'kondisi', label: 'Kondisi' },
  { key: 'denda', label: 'Denda' },
]

const statusChartData = computed(() => {
  if (!laporanPeminjaman.value) return []
  return Object.entries(laporanPeminjaman.value.ringkasan.per_status || {}).map(([status, total]) => ({
    label: STATUS_PEMINJAMAN_LABELS[status as keyof typeof STATUS_PEMINJAMAN_LABELS] || status,
    value: total,
  }))
})

const kondisiChartData = computed(() => {
  if (!laporanPengembalian.value) return []
  return Object.entries(laporanPengembalian.value.ringkasan.per_kondisi || {}).map(([kondisi, total]) => ({
    label: KONDISI_KEMBALI_LABELS[kondisi as keyof typeof KONDISI_KEMBALI_LABELS] || kondisi,
    value: total,
  }))
})

async function generateLaporanPeminjaman() {
  if (!filters.value.dari || !filters.value.sampai) {
    toast.error('Pilih periode terlebih dahulu')
    return
  }

  loading.value = true
  try {
    laporanPeminjaman.value = await getLaporanPeminjaman({
      dari: filters.value.dari,
      sampai: filters.value.sampai,
    })
    toast.success('Laporan peminjaman berhasil dibuat')
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

async function generateLaporanPengembalian() {
  if (!filters.value.dari || !filters.value.sampai) {
    toast.error('Pilih periode terlebih dahulu')
    return
  }

  loading.value = true
  try {
    laporanPengembalian.value = await getLaporanPengembalian({
      dari: filters.value.dari,
      sampai: filters.value.sampai,
    })
    toast.success('Laporan pengembalian berhasil dibuat')
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    loading.value = false
  }
}

function getTotalAlat(peminjaman: Peminjaman): number {
  return peminjaman.detail?.reduce((sum, item) => sum + item.jumlah, 0) || 0
}
</script>

<template>
  <div class="mx-auto w-full max-w-7xl space-y-4 sm:space-y-8">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="space-y-1 sm:space-y-2">
        <h1
          class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none"
        >
          Laporan
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Rekap dan analisis peminjaman & pengembalian alat
        </p>
      </div>
    </header>

    <Card>
      <CardHeader>
        <CardTitle>Periode Laporan</CardTitle>
        <CardDescription>Pilih rentang tanggal untuk laporan</CardDescription>
      </CardHeader>
      <CardContent>
        <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div class="flex-1 space-y-2">
            <Label for="dari">Dari</Label>
            <Input id="dari" v-model="filters.dari" type="date" />
          </div>
          <div class="flex-1 space-y-2">
            <Label for="sampai">Sampai</Label>
            <Input id="sampai" v-model="filters.sampai" type="date" />
          </div>
        </div>
      </CardContent>
    </Card>

    <Tabs default-value="peminjaman" class="w-full">
      <TabsList class="grid w-full grid-cols-2">
        <TabsTrigger value="peminjaman">Peminjaman</TabsTrigger>
        <TabsTrigger value="pengembalian">Pengembalian</TabsTrigger>
      </TabsList>

      <TabsContent value="peminjaman" class="space-y-4">
        <div class="flex justify-end">
          <Button @click="generateLaporanPeminjaman" :disabled="loading" class="gap-1.5">
            <Loader2 v-if="loading" class="size-4 animate-spin" aria-hidden="true" />
            <FileText v-else class="size-4" aria-hidden="true" />
            Generate Laporan
          </Button>
        </div>

        <div v-if="laporanPeminjaman" class="space-y-4">
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader class="pb-2">
                <CardDescription>Total Peminjaman</CardDescription>
                <CardTitle class="text-3xl">{{ laporanPeminjaman.ringkasan.total }}</CardTitle>
              </CardHeader>
            </Card>

            <Card v-for="(total, status) in laporanPeminjaman.ringkasan.per_status" :key="status">
              <CardHeader class="pb-2">
                <CardDescription>{{ STATUS_PEMINJAMAN_LABELS[status as keyof typeof STATUS_PEMINJAMAN_LABELS] }}</CardDescription>
                <CardTitle class="text-3xl">{{ total }}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <section
            class="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03] sm:rounded-2xl"
          >
            <div class="scrollbar-modern overflow-x-auto max-sm:[&_td]:px-3 max-sm:[&_td]:py-2.5 max-sm:[&_th]:px-3">
              <DataTable :columns="columnsPeminjaman" :rows="laporanPeminjaman.data" :loading="false">
                <template #cell-kode="{ row }">
                  <span class="text-[13px] font-medium tracking-tight text-foreground sm:text-sm">
                    {{ (row as Peminjaman).kode }}
                  </span>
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

                <template #cell-tanggal_jatuh_tempo="{ row }">
                  <span class="text-xs tabular-nums text-muted-foreground sm:text-[13px]">
                    {{ formatDate((row as Peminjaman).tanggal_jatuh_tempo) }}
                  </span>
                </template>

                <template #cell-status="{ row }">
                  <StatusBadge :value="(row as Peminjaman).status" type="status" />
                </template>

                <template #cell-jumlah_alat="{ row }">
                  <span class="text-[13px] tabular-nums text-foreground sm:text-sm">
                    {{ getTotalAlat(row as Peminjaman) }} unit
                  </span>
                </template>
              </DataTable>
            </div>
          </section>
        </div>
      </TabsContent>

      <TabsContent value="pengembalian" class="space-y-4">
        <div class="flex justify-end">
          <Button @click="generateLaporanPengembalian" :disabled="loading" class="gap-1.5">
            <Loader2 v-if="loading" class="size-4 animate-spin" aria-hidden="true" />
            <FileText v-else class="size-4" aria-hidden="true" />
            Generate Laporan
          </Button>
        </div>

        <div v-if="laporanPengembalian" class="space-y-4">
          <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader class="pb-2">
                <CardDescription>Total Catatan</CardDescription>
                <CardTitle class="text-3xl">{{ laporanPengembalian.ringkasan.total_catatan }}</CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader class="pb-2">
                <CardDescription>Total Unit</CardDescription>
                <CardTitle class="text-3xl">{{ laporanPengembalian.ringkasan.total_unit }}</CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader class="pb-2">
                <CardDescription>Total Denda</CardDescription>
                <CardTitle class="text-2xl">
                  {{ formatCurrency(Number(laporanPengembalian.ringkasan.total_denda)) }}
                </CardTitle>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader class="pb-2">
                <CardDescription>Terlambat</CardDescription>
                <CardTitle class="text-3xl">{{ laporanPengembalian.ringkasan.catatan_terlambat }}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <section
            class="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03] sm:rounded-2xl"
          >
            <div class="scrollbar-modern overflow-x-auto max-sm:[&_td]:px-3 max-sm:[&_td]:py-2.5 max-sm:[&_th]:px-3">
              <DataTable :columns="columnsPengembalian" :rows="laporanPengembalian.data" :loading="false">
                <template #cell-kode="{ row }">
                  <span class="text-[13px] font-medium tracking-tight text-foreground sm:text-sm">
                    {{ (row as Pengembalian).detail_peminjaman?.peminjaman?.kode || '-' }}
                  </span>
                </template>

                <template #cell-peminjam="{ row }">
                  <span class="text-[13px] text-muted-foreground sm:text-sm">
                    {{ (row as Pengembalian).detail_peminjaman?.peminjaman?.peminjam?.nama || '-' }}
                  </span>
                </template>

                <template #cell-alat="{ row }">
                  <span class="text-[13px] text-foreground sm:text-sm">
                    {{ (row as Pengembalian).detail_peminjaman?.alat?.nama || '-' }}
                  </span>
                </template>

                <template #cell-jumlah="{ row }">
                  <span class="text-[13px] tabular-nums text-foreground sm:text-sm">
                    {{ (row as Pengembalian).jumlah }} unit
                  </span>
                </template>

                <template #cell-tanggal_kembali="{ row }">
                  <span class="text-xs tabular-nums text-muted-foreground sm:text-[13px]">
                    {{ formatDate((row as Pengembalian).tanggal_kembali) }}
                  </span>
                </template>

                <template #cell-kondisi="{ row }">
                  <StatusBadge :value="(row as Pengembalian).kondisi" type="kondisi" />
                </template>

                <template #cell-denda="{ row }">
                  <span
                    :class="[
                      'text-[13px] font-medium tabular-nums sm:text-sm',
                      Number((row as Pengembalian).total_denda) > 0
                        ? 'text-destructive'
                        : 'text-muted-foreground'
                    ]"
                  >
                    {{ formatCurrency(Number((row as Pengembalian).total_denda)) }}
                  </span>
                </template>
              </DataTable>
            </div>
          </section>
        </div>
      </TabsContent>
    </Tabs>
  </div>
</template>
