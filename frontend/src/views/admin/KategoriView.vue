<!--
  POLA HALAMAN CRUD

  Cara menyalin halaman ini untuk resource lain:
  1. Ganti semua referensi "Kategori" dengan nama resource (mis. "Alat", "User")
  2. Sesuaikan kolom tabel di `columns` (lihat penanda [POLA] ganti kolom)
  3. Sesuaikan field form di template (lihat penanda [POLA] ganti field form)
  4. Ganti fetcher di usePagedList (lihat penanda [POLA] ganti fetcher)
  5. Ganti API calls di handlers (create, update, delete)
  6. Sesuaikan validasi dan struktur payload

  Catatan desain (jangan diubah per-halaman agar konsisten):
  - Satu aksen saja (warna primary), sisanya netral lewat token semantik.
  - Border tipis + ring halus menggantikan shadow tebal.
  - Aksi baris dibuat redup lalu menguat saat hover/fokus, tetap terlihat di layar sentuh.
  - Semua transisi hanya warna/opacity, dan dimatikan oleh motion-reduce.
  - Mobile-first: jarak rapat (12-16px) di mobile, lega mulai breakpoint sm.
-->

<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { Plus, Pencil, Trash2, Loader2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { usePagedList } from '@/composables/usePagedList'
import { useFormErrors } from '@/composables/useFormErrors'
import { useConfirm } from '@/composables/useConfirm'
// [POLA] ganti import API
import { getKategori, createKategori, updateKategori, deleteKategori } from '@/api/kategori'
import type { Kategori, KategoriPayload } from '@/types'
import { getErrorMessage } from '@/lib/http'

// [POLA] ganti fetcher
const { items, loading, filters, reload, resetFilters } = usePagedList<Kategori>(getKategori)

// [POLA] ganti kolom
const columns: DataTableColumn[] = [
  { key: 'nama', label: 'Nama' },
  { key: 'deskripsi', label: 'Deskripsi' },
  { key: 'actions', label: 'Aksi', class: 'w-24 text-right sm:w-28' },
]

const dialogOpen = ref(false)
const mode = ref<'create' | 'edit'>('create')
const editingId = ref<number | null>(null)
const saving = ref(false)

// [POLA] ganti field form sesuai payload
const form = ref<KategoriPayload>({
  nama: '',
  deskripsi: '',
})

const { errors, setFromError, clear: clearErrors, first } = useFormErrors()
const { confirm } = useConfirm()

const dialogTitle = computed(() => mode.value === 'create' ? 'Tambah Kategori' : 'Ubah Kategori')

function openCreateDialog() {
  mode.value = 'create'
  editingId.value = null
  resetForm()
  dialogOpen.value = true
}

function openEditDialog(item: Kategori) {
  mode.value = 'edit'
  editingId.value = item.id
  // [POLA] sesuaikan mapping field
  form.value = {
    nama: item.nama,
    deskripsi: item.deskripsi ?? '',
  }
  clearErrors()
  dialogOpen.value = true
}

function resetForm() {
  // [POLA] reset field form
  form.value = {
    nama: '',
    deskripsi: '',
  }
  clearErrors()
}

function closeDialog() {
  if (saving.value) return
  dialogOpen.value = false
  resetForm()
}

async function handleSave() {
  if (saving.value) return
  clearErrors()
  saving.value = true

  try {
    // [POLA] ganti API call
    if (mode.value === 'create') {
      await createKategori(form.value)
      toast.success('Kategori berhasil ditambahkan')
    } else {
      await updateKategori(editingId.value!, form.value)
      toast.success('Kategori berhasil diubah')
    }
    // closeDialog() menolak menutup selama saving masih true
    saving.value = false
    closeDialog()
    reload()
  } catch (e) {
    if (!setFromError(e)) {
      toast.error(getErrorMessage(e, 'Gagal menyimpan kategori'))
    }
  } finally {
    saving.value = false
  }
}

async function handleDelete(item: Kategori) {
  const confirmed = await confirm({
    title: 'Hapus Kategori',
    description: `Apakah Anda yakin ingin menghapus kategori "${item.nama}"? Tindakan ini tidak dapat dibatalkan.`,
    confirmText: 'Hapus',
    destructive: true,
  })

  if (!confirmed) return

  try {
    await deleteKategori(item.id)
    toast.success('Kategori berhasil dihapus')
    reload()
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal menghapus kategori'))
  }
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl space-y-4 sm:space-y-8">
    <!-- [POLA] ganti header -->
    <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="space-y-1 sm:space-y-2">
        <h1 class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none">
          Kategori
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Kelompokkan alat agar lebih mudah dicari dan dikelola.
        </p>
      </div>
      <Button
        class="h-11 w-full gap-2 rounded-lg pl-3.5 pr-4 font-medium shadow-sm sm:h-10 sm:w-auto"
        @click="openCreateDialog"
      >
        <Plus class="size-4" aria-hidden="true" />
        Tambah Kategori
      </Button>
    </header>

    <div class="space-y-3">
      <FilterBar v-model:q="filters.q" @reset="resetFilters" />

      <!-- [POLA] sesuaikan cell template dengan kolom -->
      <section
        class="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03] sm:rounded-2xl"
        aria-label="Daftar kategori"
      >
        <!-- max-sm: merapatkan padding sel DataTable hanya di mobile -->
        <div class="scrollbar-modern overflow-x-auto max-sm:[&_td]:px-3 max-sm:[&_td]:py-2.5 max-sm:[&_th]:px-3">
          <DataTable :columns="columns" :rows="items" :loading="loading">
            <template #cell-nama="{ row }">
              <div class="flex items-center gap-2 sm:gap-3">
                <span
                  class="flex size-7 shrink-0 select-none items-center justify-center rounded-md border border-border bg-muted/60 text-xs font-semibold uppercase tabular-nums text-muted-foreground sm:size-8"
                  aria-hidden="true"
                >
                  {{ row.nama?.trim().charAt(0) || '?' }}
                </span>
                <span class="text-[13px] font-medium tracking-tight text-foreground sm:text-sm">{{ row.nama }}</span>
              </div>
            </template>

            <template #cell-deskripsi="{ row }">
              <span
                class="line-clamp-2 min-w-32 max-w-md text-[13px] leading-relaxed sm:text-sm"
                :class="row.deskripsi ? 'text-muted-foreground' : 'text-muted-foreground/60'"
              >
                <template v-if="row.deskripsi">{{ row.deskripsi }}</template>
                <template v-else>
                  <span aria-hidden="true">—</span>
                  <span class="sr-only">Tidak ada deskripsi</span>
                </template>
              </span>
            </template>

            <template #cell-actions="{ row }">
              <div class="flex items-center justify-end gap-0.5">
                <Button
                  variant="ghost"
                  size="icon"
                  class="size-10 rounded-lg text-muted-foreground/70 transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none sm:size-9"
                  :aria-label="`Ubah kategori ${row.nama}`"
                  title="Ubah"
                  @click="openEditDialog(row)"
                >
                  <Pencil class="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  class="size-10 rounded-lg text-muted-foreground/70 transition-colors duration-150 hover:bg-destructive/10 hover:text-destructive motion-reduce:transition-none sm:size-9"
                  :aria-label="`Hapus kategori ${row.nama}`"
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
                  :title="filters.q ? 'Kategori tidak ditemukan' : 'Belum ada kategori'"
                  :description="
                    filters.q
                      ? 'Coba kata kunci lain atau atur ulang pencarian.'
                      : 'Buat kategori pertama untuk mulai mengelompokkan alat.'
                  "
                />
                <Button
                  v-if="!filters.q"
                  variant="outline"
                  class="h-10 gap-2 rounded-lg"
                  @click="openCreateDialog"
                >
                  <Plus class="size-4" aria-hidden="true" />
                  Tambah Kategori
                </Button>
              </div>
            </template>
          </DataTable>
        </div>
      </section>
    </div>

    <!-- [POLA] ganti field form -->
    <Dialog :open="dialogOpen" @update:open="(open) => !open && !saving && closeDialog()">
      <DialogContent
        class="w-[calc(100vw-2rem)] max-w-md gap-0 overflow-hidden rounded-2xl p-0 sm:w-full"
      >
        <form
          novalidate
          class="flex max-h-[calc(100dvh-2rem)] flex-col"
          @submit.prevent="handleSave"
        >
          <!-- pr-12 menyisakan ruang untuk tombol tutup (X) bawaan dialog -->
          <DialogHeader class="shrink-0 space-y-1 px-4 pb-3 pr-12 pt-4 text-left sm:px-6 sm:pb-4 sm:pr-14 sm:pt-6">
            <DialogTitle class="text-base font-semibold tracking-tight text-balance sm:text-xl">
              {{ dialogTitle }}
            </DialogTitle>
            <DialogDescription class="text-[13px] leading-relaxed text-muted-foreground text-pretty sm:text-sm">
              {{
                mode === 'create'
                  ? 'Beri nama dan penjelasan singkat agar mudah dikenali.'
                  : 'Perbarui nama atau deskripsi kategori ini.'
              }}
            </DialogDescription>
          </DialogHeader>

          <!-- Hanya bagian ini yang scroll; header dan footer tetap terlihat -->
          <div class="scrollbar-modern min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 pb-3 pt-1 sm:space-y-5 sm:px-6 sm:pb-6 sm:pt-2">
            <div class="space-y-1.5 sm:space-y-2">
              <Label for="nama" class="text-[13px] font-medium sm:text-sm">
                Nama <span class="text-destructive" aria-hidden="true">*</span>
                <span class="sr-only">(wajib diisi)</span>
              </Label>
              <!-- text-base di mobile mencegah iOS Safari zoom otomatis saat fokus -->
              <Input
                id="nama"
                v-model="form.nama"
                class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                placeholder="Contoh: Alat Ukur"
                autocomplete="off"
                enterkeyhint="next"
                required
                :aria-invalid="!!first('nama')"
                :aria-describedby="first('nama') ? 'nama-error' : undefined"
              />
              <p v-if="first('nama')" id="nama-error" role="alert" class="text-[13px] text-destructive sm:text-sm">
                {{ first('nama') }}
              </p>
            </div>

            <div class="space-y-1.5 sm:space-y-2">
              <Label for="deskripsi" class="flex items-baseline justify-between gap-2 text-[13px] font-medium sm:text-sm">
                Deskripsi
                <span class="text-xs font-normal text-muted-foreground">Opsional</span>
              </Label>
              <Textarea
                id="deskripsi"
                v-model="form.deskripsi"
                class="min-h-20 resize-none rounded-lg text-base leading-relaxed placeholder:text-sm sm:min-h-24 sm:text-sm"
                placeholder="Jelaskan singkat kategori ini"
                rows="3"
                :aria-invalid="!!first('deskripsi')"
                :aria-describedby="first('deskripsi') ? 'deskripsi-error' : undefined"
              />
              <p v-if="first('deskripsi')" id="deskripsi-error" role="alert" class="text-[13px] text-destructive sm:text-sm">
                {{ first('deskripsi') }}
              </p>
            </div>
          </div>

          <DialogFooter
            class="shrink-0 p-0 m-0 flex-col-reverse gap-2 px-4 pb-2 pt-2 sm:flex-row sm:justify-end sm:px-6 sm:pb-6"
          >
            <Button
              type="button"
              variant="ghost"
              class="h-11 w-full rounded-lg sm:h-10 sm:w-auto"
              :disabled="saving"
              @click="closeDialog"
            >
              Batal
            </Button>
            <Button
              type="submit"
              class="h-11 w-full gap-2 rounded-lg font-medium sm:h-10 sm:w-auto sm:min-w-28"
              :disabled="saving"
            >
              <Loader2 v-if="saving" class="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              {{ saving ? 'Menyimpan…' : 'Simpan' }}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>