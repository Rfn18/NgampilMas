<!--
  POLA HALAMAN CRUD - ALAT LIST (selaras dengan pola User)

  Halaman ini menampilkan daftar alat dengan filter dan navigasi ke form create/edit.
  Form ada di halaman terpisah (AlatFormView.vue).
-->

<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import { Plus, Pencil, Trash2, Package } from 'lucide-vue-next'
import FilterSelect from '@/components/common/FilterSelect.vue'
import { Button } from '@/components/ui/button'
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { usePagedList } from '@/composables/usePagedList'
import { useConfirm } from '@/composables/useConfirm'
import { getAlat, deleteAlat } from '@/api/alat'
import { getKategori } from '@/api/kategori'
import type { Alat } from '@/types'
import { getErrorMessage } from '@/lib/http'

const { items, loading, filters, reload, resetFilters, meta, setPage } = usePagedList<
  Alat,
  { kategori_id?: string }
>(
  (params) =>
    getAlat({
      ...params,
      kategori_id: params.kategori_id && params.kategori_id !== 'all' 
        ? parseInt(params.kategori_id) 
        : undefined,
    }),
  { initialFilters: { kategori_id: 'all' } }
)

const columns: DataTableColumn[] = [
  { key: 'foto', label: 'Foto', class: 'w-20' },
  { key: 'kode', label: 'Kode' },
  { key: 'nama', label: 'Nama' },
  { key: 'kategori', label: 'Kategori' },
  { key: 'stok', label: 'Stok' },
  { key: 'kondisi', label: 'Kondisi' },
  { key: 'is_active', label: 'Status' },
  { key: 'actions', label: 'Aksi', class: 'w-24 text-right sm:w-28' },
]

// Load kategori untuk filter
const { items: kategoriList } = usePagedList(() => getKategori(), { perPage: 100 })

const kategoriOptions = computed(() =>
  kategoriList.value.map((k) => ({ value: String(k.id), label: k.nama }))
)

const hasActiveFilter = computed(
  () => !!filters.q || filters.kategori_id !== 'all'
)

const { confirm } = useConfirm()

async function handleDelete(item: Alat) {
  const confirmed = await confirm({
    title: 'Hapus Alat',
    description: `Apakah Anda yakin ingin menghapus alat "${item.nama}"? Tindakan ini tidak dapat dibatalkan.`,
    confirmText: 'Hapus',
    destructive: true,
  })

  if (!confirmed) return

  try {
    await deleteAlat(item.id)
    toast.success('Alat berhasil dihapus')
    reload()
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal menghapus alat'))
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
          Alat
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Kelola alat yang tersedia untuk dipinjam beserta stok dan kondisinya.
        </p>
      </div>
      <Button
        as-child
        class="h-11 w-full gap-2 rounded-lg pl-3.5 pr-4 font-medium shadow-sm sm:h-10 sm:w-auto"
      >
        <RouterLink :to="{ name: 'admin.alat.create' }">
          <Plus class="size-4" aria-hidden="true" />
          Tambah Alat
        </RouterLink>
      </Button>
    </header>

    <div class="space-y-3">
      <FilterBar v-model:q="filters.q" placeholder="Cari nama atau kode alat…" :can-reset="hasActiveFilter" @reset="resetFilters">
        <FilterSelect
          v-model="filters.kategori_id"
          label="Filter kategori"
          all-label="Semua Kategori"
          :options="kategoriOptions"
        />
      </FilterBar>

      <section
        class="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03] sm:rounded-2xl"
        aria-label="Daftar alat"
      >
        <div class="scrollbar-modern overflow-x-auto max-sm:[&_td]:px-3 max-sm:[&_td]:py-2.5 max-sm:[&_th]:px-3">
          <DataTable
            :columns="columns"
            :rows="items"
            :loading="loading"
            :meta="meta"
            @update:page="setPage"
          >
            <template #cell-foto="{ row }">
              <div
                class="flex size-12 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/60 sm:size-14"
              >
                <img
                  v-if="row.foto_url"
                  :src="row.foto_url"
                  :alt="row.nama"
                  class="size-full object-cover"
                />
                <Package v-else class="size-5 text-muted-foreground/50" aria-hidden="true" />
              </div>
            </template>

            <template #cell-kode="{ row }">
              <code
                class="rounded bg-muted/60 px-1.5 py-0.5 text-[13px] font-medium tabular-nums text-foreground sm:text-sm"
              >
                {{ row.kode }}
              </code>
            </template>

            <template #cell-nama="{ row }">
              <span class="text-[13px] font-medium text-foreground sm:text-sm">{{ row.nama }}</span>
            </template>

            <template #cell-kategori="{ row }">
              <span class="text-[13px] text-muted-foreground sm:text-sm">
                {{ row.kategori?.nama || '-' }}
              </span>
            </template>

            <template #cell-stok="{ row }">
              <div class="flex items-baseline gap-1 text-[13px] tabular-nums sm:text-sm">
                <span class="font-medium text-foreground">{{ row.stok_tersedia }}</span>
                <span class="text-muted-foreground">/</span>
                <span class="text-muted-foreground">{{ row.stok_total }}</span>
              </div>
            </template>

            <template #cell-kondisi="{ row }">
              <StatusBadge :value="row.kondisi" type="kondisi" />
            </template>

            <template #cell-is_active="{ row }">
              <StatusBadge :value="row.is_active" type="active" />
            </template>

            <template #cell-actions="{ row }">
              <div class="flex items-center justify-end gap-0.5">
                <Button
                  as-child
                  variant="ghost"
                  size="icon"
                  class="size-10 rounded-lg text-muted-foreground/70 transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none sm:size-9"
                  :aria-label="`Ubah alat ${row.nama}`"
                  title="Ubah"
                >
                  <RouterLink :to="{ name: 'admin.alat.edit', params: { id: row.id } }">
                    <Pencil class="size-4" aria-hidden="true" />
                  </RouterLink>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  class="size-10 rounded-lg text-muted-foreground/70 transition-colors duration-150 hover:bg-destructive/10 hover:text-destructive motion-reduce:transition-none sm:size-9"
                  :aria-label="`Hapus alat ${row.nama}`"
                  title="Hapus"
                  @click="handleDelete(row)"
                >
                  <Trash2 class="size-4" aria-hidden="true" />
                </Button>
              </div>
            </template>

            <template #empty>
              <div class="flex flex-col items-center gap-3 py-8 sm:gap-5 sm:py-14">
                <EmptyState
                  :title="hasActiveFilter ? 'Alat tidak ditemukan' : 'Belum ada alat'"
                  :description="
                    hasActiveFilter
                      ? 'Coba kata kunci atau filter lain, atau atur ulang pencarian.'
                      : 'Tambahkan alat pertama untuk mulai mengelola inventori.'
                  "
                />
                <Button
                  v-if="!hasActiveFilter"
                  as-child
                  variant="outline"
                  class="h-10 gap-2 rounded-lg"
                >
                  <RouterLink :to="{ name: 'admin.alat.create' }">
                    <Plus class="size-4" aria-hidden="true" />
                    Tambah Alat
                  </RouterLink>
                </Button>
              </div>
            </template>
          </DataTable>
        </div>
      </section>
    </div>
  </div>
</template>
