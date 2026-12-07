<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Eye } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import FilterSelect from '@/components/common/FilterSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { Input } from '@/components/ui/input'
import { usePagedList } from '@/composables/usePagedList'
import { getPeminjaman } from '@/api/peminjaman'
import type { Peminjaman } from '@/types'
import { STATUS_PEMINJAMAN_LABELS } from '@/constants/status'
import { formatDate } from '@/lib/format'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const statusOptions = [
  { value: 'all', label: 'Semua Status' },
  ...Object.entries(STATUS_PEMINJAMAN_LABELS).map(([value, label]) => ({ value, label })),
]

const terlambatOptions = [
  { value: 'all', label: 'Semua' },
  { value: 'true', label: 'Terlambat' },
  { value: 'false', label: 'Tepat Waktu' },
]

const { items, loading, filters, reload, resetFilters, meta, setPage } = usePagedList<
  Peminjaman,
  { status?: string; terlambat?: string; dari?: string; sampai?: string }
>(
  (params) =>
    getPeminjaman({
      ...params,
      status: params.status === 'all' ? undefined : (params.status as any),
      terlambat: params.terlambat === 'all' ? undefined : params.terlambat === 'true',
    }),
  { initialFilters: { status: 'all', terlambat: 'all' } }
)

const columns: DataTableColumn[] = [
  { key: 'kode', label: 'Kode' },
  { key: 'peminjam', label: 'Peminjam' },
  { key: 'tanggal_pinjam', label: 'Tgl Pinjam' },
  { key: 'tanggal_jatuh_tempo', label: 'Jatuh Tempo' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Aksi', class: 'w-20 text-right sm:w-24' },
]

const hasActiveFilter = computed(
  () =>
    !!filters.q ||
    filters.status !== 'all' ||
    filters.terlambat !== 'all' ||
    !!filters.dari ||
    !!filters.sampai
)

const canCreatePeminjaman = computed(
  () => auth.user?.role === 'peminjam' || auth.user?.role === 'admin'
)

function viewDetail(id: number) {
  router.push({ name: 'peminjaman.detail', params: { id } })
}

function createPeminjaman() {
  router.push({ name: 'peminjaman.create' })
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl space-y-4 sm:space-y-8">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="space-y-1 sm:space-y-2">
        <h1
          class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none"
        >
          Peminjaman
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Kelola dan pantau peminjaman alat
        </p>
      </div>
      <Button
        v-if="canCreatePeminjaman"
        @click="createPeminjaman"
        class="h-11 w-full gap-2 rounded-lg pl-3.5 pr-4 font-medium shadow-sm sm:h-10 sm:w-auto"
      >
        <Plus class="size-4" aria-hidden="true" />
        Ajukan Peminjaman
      </Button>
    </header>

    <div class="space-y-3">
      <FilterBar
        v-model:q="filters.q"
        placeholder="Cari kode atau peminjam…"
        :can-reset="hasActiveFilter"
        @reset="resetFilters"
      >
        <FilterSelect
          v-model="filters.status"
          label="Filter status"
          all-label="Semua Status"
          :options="statusOptions"
        />
        <FilterSelect
          v-model="filters.terlambat"
          label="Filter keterlambatan"
          all-label="Semua"
          :options="terlambatOptions"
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
          :title="hasActiveFilter ? 'Tidak ditemukan' : 'Belum ada peminjaman'"
          :description="
            hasActiveFilter
              ? 'Coba ubah kata kunci atau filter'
              : 'Ajukan peminjaman untuk memulai'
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
                  v-if="(row as Peminjaman).is_terlambat"
                  class="text-[11px] font-medium text-destructive sm:text-xs"
                >
                  Terlambat
                </span>
              </div>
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
