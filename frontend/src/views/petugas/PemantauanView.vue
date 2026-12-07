<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Eye } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import FilterSelect from '@/components/common/FilterSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { usePagedList } from '@/composables/usePagedList'
import { getPeminjaman } from '@/api/peminjaman'
import type { Peminjaman } from '@/types'
import { formatDate } from '@/lib/format'

const router = useRouter()

const terlambatOptions = [
  { value: 'all', label: 'Semua' },
  { value: 'true', label: 'Terlambat' },
  { value: 'false', label: 'Tepat Waktu' },
]

const { items, loading, filters, reload, resetFilters, meta, setPage } = usePagedList<
  Peminjaman,
  { terlambat?: string }
>(
  (params) =>
    getPeminjaman({
      ...params,
      status: 'dipinjam',
      terlambat: params.terlambat === 'all' ? undefined : params.terlambat === 'true',
    }),
  { initialFilters: { terlambat: 'all' } }
)

const columns: DataTableColumn[] = [
  { key: 'kode', label: 'Kode' },
  { key: 'peminjam', label: 'Peminjam' },
  { key: 'tanggal_pinjam', label: 'Tgl Pinjam' },
  { key: 'tanggal_jatuh_tempo', label: 'Jatuh Tempo' },
  { key: 'jumlah_alat', label: 'Jumlah Alat' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Aksi', class: 'w-20 text-right sm:w-24' },
]

const hasActiveFilter = computed(
  () => !!filters.q || filters.terlambat !== 'all'
)

function viewDetail(id: number) {
  router.push({ name: 'peminjaman.detail', params: { id } })
}

function getTotalAlat(peminjaman: Peminjaman): number {
  return peminjaman.detail?.reduce((sum, item) => sum + item.jumlah, 0) || 0
}

function getHariTersisa(peminjaman: Peminjaman): string {
  const jatuhTempo = new Date(peminjaman.tanggal_jatuh_tempo)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  jatuhTempo.setHours(0, 0, 0, 0)
  
  const diffTime = jatuhTempo.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) {
    return `${Math.abs(diffDays)} hari terlambat`
  } else if (diffDays === 0) {
    return 'Jatuh tempo hari ini'
  } else {
    return `${diffDays} hari lagi`
  }
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl space-y-4 sm:space-y-8">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="space-y-1 sm:space-y-2">
        <h1
          class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none"
        >
          Pemantauan
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Pantau peminjaman yang sedang berjalan
        </p>
      </div>
    </header>

    <div class="space-y-3">
      <FilterBar
        v-model:q="filters.q"
        placeholder="Cari kode atau peminjam…"
        :can-reset="hasActiveFilter"
        @reset="resetFilters"
      >
        <FilterSelect
          v-model="filters.terlambat"
          label="Filter keterlambatan"
          all-label="Semua"
          :options="terlambatOptions"
        />
      </FilterBar>

      <section
        v-if="!loading && items.length === 0"
        class="flex min-h-80 items-center justify-center rounded-xl border border-dashed border-border bg-card/30 sm:rounded-2xl"
        aria-label="Tidak ada data"
      >
        <EmptyState
          icon="FileSearch"
          :title="hasActiveFilter ? 'Tidak ditemukan' : 'Tidak ada peminjaman aktif'"
          :description="
            hasActiveFilter
              ? 'Coba ubah kata kunci atau filter'
              : 'Belum ada peminjaman yang sedang berjalan'
          "
        />
      </section>

      <section
        v-else
        class="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03] sm:rounded-2xl"
        aria-label="Daftar peminjaman"
      >
        <div class="scrollbar-modern overflow-x-auto max-sm:[&_td]:px-3 max-sm:[&_td]:py-2.5 max-sm:[&_th]:px-3">
          <DataTable :columns="columns" :rows="items" :loading="loading" :meta="meta" @update:page="setPage">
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
              <div class="flex flex-col gap-0.5">
                <span class="text-xs tabular-nums text-muted-foreground sm:text-[13px]">
                  {{ formatDate((row as Peminjaman).tanggal_jatuh_tempo) }}
                </span>
                <span
                  :class="[
                    'text-[11px] font-medium sm:text-xs',
                    (row as Peminjaman).is_terlambat ? 'text-destructive' : 'text-muted-foreground'
                  ]"
                >
                  {{ getHariTersisa(row as Peminjaman) }}
                </span>
              </div>
            </template>

            <template #cell-jumlah_alat="{ row }">
              <span class="text-[13px] tabular-nums text-foreground sm:text-sm">
                {{ getTotalAlat(row as Peminjaman) }} unit
              </span>
            </template>

            <template #cell-status="{ row }">
              <StatusBadge :value="(row as Peminjaman).status" type="status" />
            </template>

            <template #cell-actions="{ row }">
              <div class="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  @click="viewDetail((row as Peminjaman).id)"
                  class="size-8 p-0 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Lihat detail"
                >
                  <Eye class="size-4" aria-hidden="true" />
                </Button>
              </div>
            </template>
          </DataTable>
        </div>
      </section>
    </div>
  </div>
</template>
