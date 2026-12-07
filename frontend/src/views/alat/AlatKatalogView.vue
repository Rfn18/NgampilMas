<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { Package } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import FilterBar from '@/components/common/FilterBar.vue'
import FilterSelect from '@/components/common/FilterSelect.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { usePagedList } from '@/composables/usePagedList'
import { getAlat } from '@/api/alat'
import { getKategori } from '@/api/kategori'
import type { Alat } from '@/types'
import { formatCurrency } from '@/lib/format'

const router = useRouter()

const { items: kategoriList } = usePagedList(() => getKategori(), { perPage: 100 })

const kategoriOptions = computed(() =>
  kategoriList.value.map((k) => ({ value: String(k.id), label: k.nama }))
)

const { items, loading, filters, reload, resetFilters, meta, setPage } = usePagedList<
  Alat,
  { kategori_id?: string }
>(
  (params) =>
    getAlat({
      ...params,
      kategori_id: params.kategori_id === 'all' ? undefined : Number(params.kategori_id),
    }),
  { initialFilters: { kategori_id: 'all' } }
)

const hasActiveFilter = computed(() => !!filters.q || filters.kategori_id !== 'all')

function pinjamAlat(alat: Alat) {
  router.push({ name: 'peminjaman.create', query: { alat_id: alat.id } })
}
</script>

<template>
  <div class="mx-auto w-full max-w-7xl space-y-4 sm:space-y-8">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="space-y-1 sm:space-y-2">
        <h1
          class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none"
        >
          Katalog Alat
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Jelajahi dan pinjam alat yang tersedia
        </p>
      </div>
    </header>

    <div class="space-y-3">
      <FilterBar
        v-model:q="filters.q"
        placeholder="Cari nama atau kode alat…"
        :can-reset="hasActiveFilter"
        @reset="resetFilters"
      >
        <FilterSelect
          v-model="filters.kategori_id"
          label="Filter kategori"
          all-label="Semua Kategori"
          :options="kategoriOptions"
        />
      </FilterBar>

      <section
        v-if="!loading && items.length === 0"
        class="flex min-h-80 items-center justify-center rounded-xl border border-dashed border-border bg-card/30 sm:rounded-2xl"
        aria-label="Tidak ada data"
      >
        <EmptyState
          icon="Package"
          :title="hasActiveFilter ? 'Tidak ditemukan' : 'Belum ada alat'"
          :description="
            hasActiveFilter
              ? 'Coba ubah kata kunci atau filter'
              : 'Belum ada alat yang tersedia untuk dipinjam'
          "
        />
      </section>

      <div v-else class="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
        <article
          v-for="alat in items"
          :key="alat.id"
          class="group overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-md"
        >
          <div class="relative aspect-video overflow-hidden bg-muted">
            <img
              v-if="alat.foto_url"
              :src="alat.foto_url"
              :alt="alat.nama"
              class="size-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div
              v-else
              class="flex size-full items-center justify-center bg-gradient-to-br from-muted to-muted/50"
            >
              <Package class="size-12 text-muted-foreground/40" aria-hidden="true" />
            </div>
            <div class="absolute right-2 top-2">
              <StatusBadge :value="alat.kondisi" type="kondisi" />
            </div>
          </div>

          <div class="space-y-3 p-4 sm:p-5">
            <div class="space-y-1">
              <h3 class="text-base font-semibold leading-tight text-foreground sm:text-lg">
                {{ alat.nama }}
              </h3>
              <p class="text-xs text-muted-foreground">{{ alat.kode }}</p>
            </div>

            <p v-if="alat.deskripsi" class="line-clamp-2 text-sm text-muted-foreground">
              {{ alat.deskripsi }}
            </p>

            <div class="flex items-center justify-between gap-3">
              <div class="space-y-0.5">
                <p class="text-xs text-muted-foreground">Stok Tersedia</p>
                <p
                  :class="[
                    'text-sm font-semibold tabular-nums',
                    alat.stok_tersedia > 0 ? 'text-foreground' : 'text-destructive'
                  ]"
                >
                  {{ alat.stok_tersedia }} / {{ alat.stok_total }}
                </p>
              </div>
              <div class="text-right">
                <p class="text-xs text-muted-foreground">Denda/hari</p>
                <p class="text-sm font-semibold tabular-nums text-foreground">
                  {{ formatCurrency(Number(alat.tarif_denda_per_hari)) }}
                </p>
              </div>
            </div>

            <Button
              @click="pinjamAlat(alat)"
              :disabled="alat.stok_tersedia === 0"
              class="w-full"
              size="sm"
            >
              {{ alat.stok_tersedia > 0 ? 'Pinjam' : 'Stok Habis' }}
            </Button>
          </div>
        </article>
      </div>

      <div
        v-if="meta && meta.last_page > 1"
        class="flex items-center justify-between gap-3 pt-2"
      >
        <p class="text-sm text-muted-foreground">
          Halaman {{ meta.current_page }} dari {{ meta.last_page }}
        </p>
        <div class="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            :disabled="meta.current_page === 1"
            @click="setPage(meta.current_page - 1)"
          >
            Sebelumnya
          </Button>
          <Button
            variant="outline"
            size="sm"
            :disabled="meta.current_page === meta.last_page"
            @click="setPage(meta.current_page + 1)"
          >
            Berikutnya
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
