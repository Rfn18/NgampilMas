<script setup lang="ts">
import { computed } from 'vue'
import { Plus } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import FilterSelect from '@/components/common/FilterSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { usePagedList } from '@/composables/usePagedList'
import { getPengembalian } from '@/api/pengembalian'
import type { Pengembalian } from '@/types'
import { KONDISI_KEMBALI_LABELS } from '@/constants/status'
import { formatDate, formatCurrency } from '@/lib/format'

const router = useRouter()

const kondisiOptions = [
  { value: 'all', label: 'Semua Kondisi' },
  ...Object.entries(KONDISI_KEMBALI_LABELS).map(([value, label]) => ({ value, label })),
]

const terlambatOptions = [
  { value: 'all', label: 'Semua' },
  { value: 'true', label: 'Terlambat' },
  { value: 'false', label: 'Tepat Waktu' },
]

const dendaOptions = [
  { value: 'all', label: 'Semua' },
  { value: 'true', label: 'Ada Denda' },
  { value: 'false', label: 'Tanpa Denda' },
]

const { items, loading, filters, reload, resetFilters, meta, setPage } = usePagedList<
  Pengembalian,
  { kondisi?: string; terlambat?: string; denda?: string; dari?: string; sampai?: string }
>(
  (params) =>
    getPengembalian({
      ...params,
      kondisi: params.kondisi === 'all' ? undefined : (params.kondisi as any),
      terlambat: params.terlambat === 'all' ? undefined : params.terlambat === 'true',
      denda: params.denda === 'all' ? undefined : params.denda === 'true',
    }),
  { initialFilters: { kondisi: 'all', terlambat: 'all', denda: 'all' } }
)

const columns: DataTableColumn[] = [
  { key: 'kode', label: 'Kode Peminjaman' },
  { key: 'peminjam', label: 'Peminjam' },
  { key: 'alat', label: 'Alat' },
  { key: 'jumlah', label: 'Jumlah' },
  { key: 'tanggal_kembali', label: 'Tgl Kembali' },
  { key: 'kondisi', label: 'Kondisi' },
  { key: 'denda', label: 'Denda' },
]

const hasActiveFilter = computed(
  () =>
    !!filters.q ||
    filters.kondisi !== 'all' ||
    filters.terlambat !== 'all' ||
    filters.denda !== 'all' ||
    !!filters.dari ||
    !!filters.sampai
)

function createPengembalian() {
  router.push({ name: 'pengembalian.create' })
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl space-y-4 sm:space-y-8">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="space-y-1 sm:space-y-2">
        <h1
          class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none"
        >
          Pengembalian
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Kelola dan pantau pengembalian alat
        </p>
      </div>
      <Button
        @click="createPengembalian"
        class="h-11 w-full gap-2 rounded-lg pl-3.5 pr-4 font-medium shadow-sm sm:h-10 sm:w-auto"
      >
        <Plus class="size-4" aria-hidden="true" />
        Proses Pengembalian
      </Button>
    </header>

    <div class="space-y-3">
      <FilterBar
        v-model:q="filters.q"
        placeholder="Cari kode peminjaman…"
        :can-reset="hasActiveFilter"
        @reset="resetFilters"
      >
        <FilterSelect
          v-model="filters.kondisi"
          label="Filter kondisi"
          all-label="Semua Kondisi"
          :options="kondisiOptions"
        />
        <FilterSelect
          v-model="filters.terlambat"
          label="Filter keterlambatan"
          all-label="Semua"
          :options="terlambatOptions"
        />
        <FilterSelect
          v-model="filters.denda"
          label="Filter denda"
          all-label="Semua"
          :options="dendaOptions"
        />
        <div class="flex items-center gap-1.5">
          <Input
            v-model="filters.dari"
            type="date"
            class="h-9 w-full text-xs sm:w-36 sm:text-sm"
            aria-label="Dari tanggal"
          />
          <span class="text-xs text-muted-foreground">–</span>
          <Input
            v-model="filters.sampai"
            type="date"
            class="h-9 w-full text-xs sm:w-36 sm:text-sm"
            aria-label="Sampai tanggal"
          />
        </div>
      </FilterBar>

      <section
        v-if="!loading && items.length === 0"
        class="flex min-h-80 items-center justify-center rounded-xl border border-dashed border-border bg-card/30 sm:rounded-2xl"
        aria-label="Tidak ada data"
      >
        <EmptyState
          icon="FileSearch"
          :title="hasActiveFilter ? 'Tidak ditemukan' : 'Belum ada pengembalian'"
          :description="
            hasActiveFilter
              ? 'Coba ubah kata kunci atau filter'
              : 'Proses pengembalian untuk memulai'
          "
        />
      </section>

      <section
        v-else
        class="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03] sm:rounded-2xl"
        aria-label="Daftar pengembalian"
      >
        <div class="scrollbar-modern overflow-x-auto max-sm:[&_td]:px-3 max-sm:[&_td]:py-2.5 max-sm:[&_th]:px-3">
          <DataTable :columns="columns" :rows="items" :loading="loading" :meta="meta" @update:page="setPage">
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
              <div class="flex flex-col gap-0.5">
                <span class="text-[13px] font-medium text-foreground sm:text-sm">
                  {{ (row as Pengembalian).detail_peminjaman?.alat?.nama || '-' }}
                </span>
                <span class="text-xs text-muted-foreground">
                  {{ (row as Pengembalian).detail_peminjaman?.alat?.kode || '-' }}
                </span>
              </div>
            </template>

            <template #cell-jumlah="{ row }">
              <span class="text-[13px] tabular-nums text-foreground sm:text-sm">
                {{ (row as Pengembalian).jumlah }} unit
              </span>
            </template>

            <template #cell-tanggal_kembali="{ row }">
              <div class="flex flex-col gap-0.5">
                <span class="text-xs tabular-nums text-muted-foreground sm:text-[13px]">
                  {{ formatDate((row as Pengembalian).tanggal_kembali) }}
                </span>
                <span
                  v-if="(row as Pengembalian).hari_terlambat > 0"
                  class="text-[11px] font-medium text-destructive sm:text-xs"
                >
                  {{ (row as Pengembalian).hari_terlambat }} hari terlambat
                </span>
              </div>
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
  </div>
</template>
