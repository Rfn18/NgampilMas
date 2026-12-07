<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Eye, CheckCircle2, XCircle, Loader2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import { usePagedList } from '@/composables/usePagedList'
import { useFormErrors } from '@/composables/useFormErrors'
import { useConfirm } from '@/composables/useConfirm'
import { getPeminjaman, approvePeminjaman, rejectPeminjaman } from '@/api/peminjaman'
import type { Peminjaman } from '@/types'
import { formatDate } from '@/lib/format'
import { getErrorMessage } from '@/lib/http'

const router = useRouter()
const { confirm } = useConfirm()
const { errors, setFromError, clear: clearErrors, first } = useFormErrors()

const { items, loading, filters, reload, resetFilters, meta, setPage } = usePagedList<Peminjaman>(
  (params) =>
    getPeminjaman({
      ...params,
      status: 'diajukan',
    }),
  {}
)

const columns: DataTableColumn[] = [
  { key: 'kode', label: 'Kode' },
  { key: 'peminjam', label: 'Peminjam' },
  { key: 'tanggal_pengajuan', label: 'Tgl Pengajuan' },
  { key: 'tanggal_pinjam', label: 'Tgl Pinjam' },
  { key: 'jumlah_alat', label: 'Jumlah Alat' },
  { key: 'actions', label: 'Aksi', class: 'w-32 text-right sm:w-40' },
]

const hasActiveFilter = computed(() => !!filters.q)

const processing = ref(false)
const rejectDialogOpen = ref(false)
const rejectNote = ref('')
const selectedPeminjamanId = ref<number | null>(null)

function viewDetail(id: number) {
  router.push({ name: 'peminjaman.detail', params: { id } })
}

async function handleApprove(peminjaman: Peminjaman) {
  const ok = await confirm({
    title: 'Setujui Peminjaman',
    description: `Setujui peminjaman ${peminjaman.kode} oleh ${peminjaman.peminjam?.nama}?`,
  })
  if (!ok) return

  processing.value = true
  try {
    await approvePeminjaman(peminjaman.id)
    toast.success('Peminjaman disetujui')
    await reload()
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    processing.value = false
  }
}

function openRejectDialog(peminjaman: Peminjaman) {
  selectedPeminjamanId.value = peminjaman.id
  rejectNote.value = ''
  clearErrors()
  rejectDialogOpen.value = true
}

async function handleReject() {
  if (!rejectNote.value.trim()) {
    errors.value = { catatan_petugas: ['Catatan wajib diisi'] }
    return
  }

  if (!selectedPeminjamanId.value) return

  processing.value = true
  try {
    await rejectPeminjaman(selectedPeminjamanId.value, rejectNote.value)
    toast.success('Peminjaman ditolak')
    rejectDialogOpen.value = false
    await reload()
  } catch (err) {
    setFromError(err)
    if (!errors.value) toast.error(getErrorMessage(err))
  } finally {
    processing.value = false
  }
}

function getTotalAlat(peminjaman: Peminjaman): number {
  return peminjaman.detail?.reduce((sum, item) => sum + item.jumlah, 0) || 0
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl space-y-4 sm:space-y-8">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="space-y-1 sm:space-y-2">
        <h1
          class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none"
        >
          Pengajuan
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Proses pengajuan peminjaman yang masuk
        </p>
      </div>
    </header>

    <div class="space-y-3">
      <FilterBar
        v-model:q="filters.q"
        placeholder="Cari kode atau peminjam…"
        :can-reset="hasActiveFilter"
        @reset="resetFilters"
      />

      <section
        v-if="!loading && items.length === 0"
        class="flex min-h-80 items-center justify-center rounded-xl border border-dashed border-border bg-card/30 sm:rounded-2xl"
        aria-label="Tidak ada data"
      >
        <EmptyState
          icon="FileSearch"
          :title="hasActiveFilter ? 'Tidak ditemukan' : 'Tidak ada pengajuan'"
          :description="
            hasActiveFilter
              ? 'Coba ubah kata kunci pencarian'
              : 'Belum ada peminjaman yang diajukan'
          "
        />
      </section>

      <section
        v-else
        class="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03] sm:rounded-2xl"
        aria-label="Daftar pengajuan"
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

            <template #cell-tanggal_pengajuan="{ row }">
              <span class="text-xs tabular-nums text-muted-foreground sm:text-[13px]">
                {{ formatDate((row as Peminjaman).tanggal_pengajuan) }}
              </span>
            </template>

            <template #cell-tanggal_pinjam="{ row }">
              <span class="text-xs tabular-nums text-muted-foreground sm:text-[13px]">
                {{ formatDate((row as Peminjaman).tanggal_pinjam) }}
              </span>
            </template>

            <template #cell-jumlah_alat="{ row }">
              <span class="text-[13px] tabular-nums text-foreground sm:text-sm">
                {{ getTotalAlat(row as Peminjaman) }} unit
              </span>
            </template>

            <template #cell-actions="{ row }">
              <div class="flex justify-end gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  @click="viewDetail((row as Peminjaman).id)"
                  class="size-8 p-0 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="Lihat detail"
                >
                  <Eye class="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  @click="handleApprove(row as Peminjaman)"
                  :disabled="processing"
                  class="size-8 p-0 text-muted-foreground transition-colors hover:bg-muted hover:text-green-600"
                  aria-label="Setujui"
                >
                  <CheckCircle2 class="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  @click="openRejectDialog(row as Peminjaman)"
                  :disabled="processing"
                  class="size-8 p-0 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                  aria-label="Tolak"
                >
                  <XCircle class="size-4" aria-hidden="true" />
                </Button>
              </div>
            </template>
          </DataTable>
        </div>
      </section>
    </div>

    <Dialog v-model:open="rejectDialogOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tolak Peminjaman</DialogTitle>
          <DialogDescription>
            Peminjaman akan ditolak. Berikan alasan penolakan.
          </DialogDescription>
        </DialogHeader>

        <div class="space-y-4 py-4">
          <div class="space-y-2">
            <Label for="catatan">
              Catatan Petugas <span class="text-destructive">*</span>
            </Label>
            <Textarea
              id="catatan"
              v-model="rejectNote"
              placeholder="Alasan penolakan..."
              rows="4"
              :aria-invalid="!!first('catatan_petugas')"
            />
            <p v-if="first('catatan_petugas')" class="text-sm text-destructive">
              {{ first('catatan_petugas') }}
            </p>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="rejectDialogOpen = false" :disabled="processing">
            Batal
          </Button>
          <Button variant="destructive" @click="handleReject" :disabled="processing" class="gap-1.5">
            <Loader2 v-if="processing" class="size-4 animate-spin" aria-hidden="true" />
            <XCircle v-else class="size-4" aria-hidden="true" />
            Tolak
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
