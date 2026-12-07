<!--
  POLA HALAMAN READ-ONLY - LOG AKTIVITAS

  Halaman ini menampilkan daftar log (hanya baca) dengan filter dan dialog detail.

  Cara menyalin untuk resource read-only lain:
  1. Sesuaikan kolom tabel (lihat penanda [POLA] ganti kolom)
  2. Sesuaikan filter (lihat penanda [POLA] ganti filter)
  3. Ganti fetcher di usePagedList (lihat penanda [POLA] ganti fetcher)
  4. Sesuaikan isi dialog detail (lihat penanda [POLA] detail)
-->

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Eye, RotateCcw, Calendar } from 'lucide-vue-next'
import FilterSelect from '@/components/common/FilterSelect.vue'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { usePagedList } from '@/composables/usePagedList'
// [POLA] ganti fetcher
import { getLogAktivitas } from '@/api/logAktivitas'
import type { LogAktivitas } from '@/types'
import { AKSI_LABELS, MODUL_LABELS } from '@/constants/status'
import { formatTanggalWaktu } from '@/lib/format'

type Variant = 'default' | 'secondary' | 'destructive' | 'outline'

// [POLA] ganti fetcher
const { items, loading, filters, resetFilters, meta, setPage } = usePagedList<
  LogAktivitas,
  { modul?: string; aksi?: string; dari?: string; sampai?: string }
>(
  (params) =>
    getLogAktivitas({
      modul: params.modul === 'all' ? undefined : params.modul,
      aksi: params.aksi === 'all' ? undefined : params.aksi,
      dari: params.dari || undefined,
      sampai: params.sampai || undefined,
      page: params.page,
      per_page: params.per_page,
    }),
  { initialFilters: { modul: 'all', aksi: 'all', dari: '', sampai: '' } }
)

// [POLA] ganti kolom
const columns: DataTableColumn[] = [
  { key: 'created_at', label: 'Waktu', class: 'whitespace-nowrap' },
  { key: 'user', label: 'User' },
  { key: 'aksi', label: 'Aksi' },
  { key: 'modul', label: 'Modul' },
  { key: 'data_id', label: 'Data ID', class: 'text-right tabular-nums' },
  { key: 'ip_address', label: 'IP', class: 'whitespace-nowrap' },
  { key: 'actions', label: 'Aksi', class: 'w-20 text-right' },
]

// [POLA] ganti filter
const modulOptions = Object.entries(MODUL_LABELS).map(([value, label]) => ({ value, label }))
const aksiOptions = Object.entries(AKSI_LABELS).map(([value, label]) => ({ value, label }))

const hasActiveFilter = computed(
  () =>
    filters.modul !== 'all' ||
    filters.aksi !== 'all' ||
    !!filters.dari ||
    !!filters.sampai
)

const aksiVariants: Record<string, Variant> = {
  create: 'default',
  approve: 'default',
  register: 'default',
  verify_email: 'default',
  login: 'default',
  update: 'secondary',
  ganti_password: 'secondary',
  reset_password: 'secondary',
  delete: 'destructive',
  reject: 'destructive',
  login_gagal: 'destructive',
  cancel: 'destructive',
  logout: 'outline',
  return: 'outline',
}

function aksiLabel(aksi: string): string {
  return AKSI_LABELS[aksi] ?? aksi
}

function aksiVariant(aksi: string): Variant {
  return aksiVariants[aksi] ?? 'outline'
}

function modulLabel(modul: string): string {
  return MODUL_LABELS[modul] ?? modul
}

// [POLA] detail
const detailOpen = ref(false)
const selected = ref<LogAktivitas | null>(null)

function openDetail(item: LogAktivitas) {
  selected.value = item
  detailOpen.value = true
}

function formatJson(value: Record<string, unknown> | null): string {
  if (!value || Object.keys(value).length === 0) return '—'
  return JSON.stringify(value, null, 2)
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl space-y-4 sm:space-y-8">
    <header class="space-y-1 sm:space-y-2">
      <h1
        class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none"
      >
        Log Aktivitas
      </h1>
      <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
        Riwayat seluruh aktivitas pengguna di dalam sistem.
      </p>
    </header>

    <div class="space-y-3">
      <!-- [POLA] ganti filter -->
      <div
        class="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between"
      >
        <div class="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
          <div class="col-span-2 space-y-1.5 sm:col-span-1 sm:space-y-0">
            <FilterSelect
              v-model="filters.modul"
              label="Filter modul"
              all-label="Semua Modul"
              :options="modulOptions"
            />
          </div>
          <div class="col-span-2 space-y-1.5 sm:col-span-1 sm:space-y-0">
            <FilterSelect
              v-model="filters.aksi"
              label="Filter aksi"
              all-label="Semua Aksi"
              :options="aksiOptions"
            />
          </div>
          <div class="space-y-1.5">
            <Label for="dari" class="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar class="size-3.5" aria-hidden="true" />
              Dari
            </Label>
            <Input
              id="dari"
              v-model="filters.dari"
              type="date"
              class="h-11 rounded-lg text-base sm:h-9 sm:w-40 sm:text-sm"
            />
          </div>
          <div class="space-y-1.5">
            <Label for="sampai" class="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar class="size-3.5" aria-hidden="true" />
              Sampai
            </Label>
            <Input
              id="sampai"
              v-model="filters.sampai"
              type="date"
              class="h-11 rounded-lg text-base sm:h-9 sm:w-40 sm:text-sm"
            />
          </div>
        </div>

        <Button
          v-if="hasActiveFilter"
          type="button"
          variant="ghost"
          class="h-11 gap-2 self-start px-3 text-sm text-muted-foreground hover:text-foreground sm:h-9 sm:self-auto"
          @click="resetFilters()"
        >
          <RotateCcw class="size-3.5" aria-hidden="true" />
          Reset
        </Button>
      </div>

      <section
        class="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03] sm:rounded-2xl"
        aria-label="Daftar log aktivitas"
      >
        <div class="scrollbar-modern overflow-x-auto max-sm:[&_td]:px-3 max-sm:[&_td]:py-2.5 max-sm:[&_th]:px-3">
          <DataTable
            :columns="columns"
            :rows="items"
            :loading="loading"
            :meta="meta"
            @update:page="setPage"
          >
            <template #cell-created_at="{ row }">
              <span class="text-[13px] text-muted-foreground sm:text-sm">
                {{ formatTanggalWaktu(row.created_at) }}
              </span>
            </template>

            <template #cell-user="{ row }">
              <span class="text-[13px] font-medium text-foreground sm:text-sm">
                {{ row.user?.nama || 'Sistem' }}
              </span>
            </template>

            <template #cell-aksi="{ row }">
              <Badge :variant="aksiVariant(row.aksi)">{{ aksiLabel(row.aksi) }}</Badge>
            </template>

            <template #cell-modul="{ row }">
              <span class="text-[13px] text-muted-foreground sm:text-sm">
                {{ modulLabel(row.modul) }}
              </span>
            </template>

            <template #cell-data_id="{ row }">
              <span class="text-[13px] tabular-nums text-muted-foreground sm:text-sm">
                {{ row.data_id ?? '-' }}
              </span>
            </template>

            <template #cell-ip_address="{ row }">
              <code class="text-[12px] tabular-nums text-muted-foreground sm:text-[13px]">
                {{ row.ip_address || '-' }}
              </code>
            </template>

            <template #cell-actions="{ row }">
              <div class="flex items-center justify-end">
                <Button
                  variant="ghost"
                  size="icon"
                  class="size-10 rounded-lg text-muted-foreground/70 transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none sm:size-9"
                  :aria-label="`Lihat detail log ${row.id}`"
                  title="Detail"
                  @click="openDetail(row)"
                >
                  <Eye class="size-4" aria-hidden="true" />
                </Button>
              </div>
            </template>

            <template #empty>
              <div class="flex flex-col items-center gap-3 py-8 sm:gap-5 sm:py-14">
                <EmptyState
                  :title="hasActiveFilter ? 'Log tidak ditemukan' : 'Belum ada log'"
                  :description="
                    hasActiveFilter
                      ? 'Coba ubah filter modul, aksi, atau rentang tanggal.'
                      : 'Aktivitas pengguna akan tercatat di sini secara otomatis.'
                  "
                />
              </div>
            </template>
          </DataTable>
        </div>
      </section>
    </div>

    <!-- [POLA] detail -->
    <Dialog :open="detailOpen" @update:open="(open) => !open && (detailOpen = false)">
      <DialogContent class="w-[calc(100vw-2rem)] max-w-2xl gap-0 overflow-hidden p-0 sm:w-full">
        <DialogHeader class="shrink-0 space-y-1 px-4 pb-3 pr-12 pt-4 text-left sm:px-6 sm:pb-4 sm:pr-14 sm:pt-6">
          <DialogTitle class="text-base font-semibold tracking-tight sm:text-lg">
            Detail Log
          </DialogTitle>
          <DialogDescription class="text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
            <template v-if="selected">
              {{ aksiLabel(selected.aksi) }} · {{ modulLabel(selected.modul) }}
              <template v-if="selected.data_id"> · ID {{ selected.data_id }}</template>
              · {{ formatTanggalWaktu(selected.created_at) }}
            </template>
          </DialogDescription>
        </DialogHeader>

        <ScrollArea class="max-h-[60vh]">
          <div v-if="selected" class="space-y-4 px-4 pb-5 sm:px-6">
            <div class="space-y-1.5">
              <h3 class="text-[13px] font-medium text-foreground sm:text-sm">Data Lama</h3>
              <pre
                class="scrollbar-modern max-h-64 overflow-auto rounded-lg border border-border bg-muted/40 p-3 text-[12px] leading-relaxed text-foreground sm:text-[13px]"
              >{{ formatJson(selected.data_lama) }}</pre>
            </div>

            <div class="space-y-1.5">
              <h3 class="text-[13px] font-medium text-foreground sm:text-sm">Data Baru</h3>
              <pre
                class="scrollbar-modern max-h-64 overflow-auto rounded-lg border border-border bg-muted/40 p-3 text-[12px] leading-relaxed text-foreground sm:text-[13px]"
              >{{ formatJson(selected.data_baru) }}</pre>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  </div>
</template>
