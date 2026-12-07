<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import { ArrowLeft, Loader2, Plus, Trash2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useFormErrors } from '@/composables/useFormErrors'
import { createPengembalian } from '@/api/pengembalian'
import { getPeminjaman, getPeminjamanById } from '@/api/peminjaman'
import type { PengembalianPayload, Peminjaman, DetailPeminjaman } from '@/types'
import { KONDISI_KEMBALI_LABELS } from '@/constants/status'
import { formatDate, formatCurrency } from '@/lib/format'
import { getErrorMessage } from '@/lib/http'

const router = useRouter()

const saving = ref(false)
const loadingPeminjaman = ref(false)
const loadingDetail = ref(false)

const peminjamanList = ref<Peminjaman[]>([])
const selectedPeminjaman = ref<Peminjaman | null>(null)

const form = ref<PengembalianPayload>({
  peminjaman_id: 0,
  tanggal_kembali: new Date().toISOString().split('T')[0],
  items: [],
})

const { setFromError, clear: clearErrors, first } = useFormErrors()

const kondisiOptions = Object.entries(KONDISI_KEMBALI_LABELS).map(([value, label]) => ({
  value,
  label,
}))

const sectionClass = 'grid gap-5 p-5 sm:p-8 md:grid-cols-[13rem_1fr] md:gap-10'
const fieldClass = 'space-y-2'
const labelClass = 'text-sm font-medium text-foreground'
const controlClass = 'h-11 w-full rounded-lg text-base shadow-none sm:h-10 sm:text-sm'
const selectClass = `${controlClass} data-[size=default]:h-11 sm:data-[size=default]:h-10`
const errorClass = 'text-[13px] text-destructive'
const hintClass = 'text-xs leading-relaxed text-muted-foreground'

async function loadPeminjamanList() {
  loadingPeminjaman.value = true
  try {
    const result = await getPeminjaman({ status: 'dipinjam', per_page: 100 })
    peminjamanList.value = result.data
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal memuat daftar peminjaman'))
  } finally {
    loadingPeminjaman.value = false
  }
}

async function loadPeminjamanDetail(id: number) {
  if (!id) return
  loadingDetail.value = true
  try {
    selectedPeminjaman.value = await getPeminjamanById(id)
    // Auto-populate items dengan semua detail yang belum dikembalikan penuh
    form.value.items = (selectedPeminjaman.value.detail || [])
      .filter((d) => d.sisa > 0)
      .map((d) => ({
        detail_peminjaman_id: d.id,
        jumlah: d.sisa,
        kondisi: 'baik',
        catatan: undefined,
      }))
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal memuat detail peminjaman'))
  } finally {
    loadingDetail.value = false
  }
}

watch(
  () => form.value.peminjaman_id,
  (newId) => {
    if (newId) {
      loadPeminjamanDetail(newId)
    } else {
      selectedPeminjaman.value = null
      form.value.items = []
    }
  }
)

function getDetailPeminjaman(detailId: number): DetailPeminjaman | undefined {
  return selectedPeminjaman.value?.detail?.find((d) => d.id === detailId)
}

function calculateDenda(detailId: number, jumlah: number): number {
  const detail = getDetailPeminjaman(detailId)
  if (!detail || !selectedPeminjaman.value?.is_terlambat) return 0

  const tarifdenda = Number(detail.alat?.tarif_denda_per_hari || 0)
  const hariTerlambat = calculateHariTerlambat()
  return tarifdenda * jumlah * hariTerlambat
}

function calculateHariTerlambat(): number {
  if (!selectedPeminjaman.value?.is_terlambat) return 0
  const jatuhTempo = new Date(selectedPeminjaman.value.tanggal_jatuh_tempo)
  const kembali = new Date(form.value.tanggal_kembali)
  jatuhTempo.setHours(0, 0, 0, 0)
  kembali.setHours(0, 0, 0, 0)
  const diff = kembali.getTime() - jatuhTempo.getTime()
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
}

const totalDenda = computed(() => {
  return form.value.items.reduce((sum, item) => {
    return sum + calculateDenda(item.detail_peminjaman_id, item.jumlah)
  }, 0)
})

function removeItem(index: number) {
  form.value.items.splice(index, 1)
}

async function handleSubmit() {
  clearErrors()

  if (form.value.items.length === 0) {
    toast.error('Tambahkan minimal satu item untuk dikembalikan')
    return
  }

  saving.value = true
  try {
    await createPengembalian(form.value)
    toast.success('Pengembalian berhasil diproses')
    router.push({ name: 'pengembalian.list' })
  } catch (e) {
    setFromError(e)
    if (!first('peminjaman_id') && !first('items')) {
      toast.error(getErrorMessage(e, 'Gagal memproses pengembalian'))
    }
  } finally {
    saving.value = false
  }
}

loadPeminjamanList()
</script>

<template>
  <div class="mx-auto w-full max-w-4xl space-y-4 sm:space-y-8">
    <header class="space-y-2 sm:space-y-3">
      <RouterLink
        :to="{ name: 'pengembalian.list' }"
        class="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft class="size-4" aria-hidden="true" />
        Kembali ke daftar pengembalian
      </RouterLink>
      <div class="space-y-1">
        <h1 class="text-2xl font-semibold tracking-tight text-foreground">
          Proses Pengembalian
        </h1>
        <p class="text-sm text-muted-foreground">
          Catat pengembalian alat dari peminjam
        </p>
      </div>
    </header>

    <form
      novalidate
      class="divide-y divide-border rounded-xl border border-border bg-card"
      @submit.prevent="handleSubmit"
    >
      <section :class="sectionClass" aria-labelledby="section-info">
        <div class="space-y-1">
          <h2 id="section-info" class="text-sm font-semibold text-foreground">
            Informasi Pengembalian
          </h2>
          <p :class="hintClass">Pilih peminjaman dan tanggal pengembalian.</p>
        </div>

        <div class="min-w-0 space-y-5">
          <div :class="fieldClass">
            <Label for="peminjaman_id" :class="labelClass">
              Peminjaman <span class="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Select v-model="form.peminjaman_id" :disabled="loadingPeminjaman">
              <SelectTrigger
                id="peminjaman_id"
                :class="selectClass"
                :aria-invalid="!!first('peminjaman_id')"
              >
                <SelectValue placeholder="Pilih peminjaman" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="p in peminjamanList" :key="p.id" :value="p.id">
                  {{ p.kode }} – {{ p.peminjam?.nama }}
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="first('peminjaman_id')" role="alert" :class="errorClass">
              {{ first('peminjaman_id') }}
            </p>
          </div>

          <div v-if="selectedPeminjaman" class="rounded-lg border border-border bg-muted/30 p-3 sm:p-4">
            <div class="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p class="text-xs text-muted-foreground">Peminjam</p>
                <p class="font-medium text-foreground">{{ selectedPeminjaman.peminjam?.nama }}</p>
              </div>
              <div>
                <p class="text-xs text-muted-foreground">Tanggal Pinjam</p>
                <p class="font-medium text-foreground">{{ formatDate(selectedPeminjaman.tanggal_pinjam) }}</p>
              </div>
              <div>
                <p class="text-xs text-muted-foreground">Jatuh Tempo</p>
                <p class="font-medium text-foreground">{{ formatDate(selectedPeminjaman.tanggal_jatuh_tempo) }}</p>
              </div>
              <div>
                <p class="text-xs text-muted-foreground">Status</p>
                <p
                  :class="[
                    'font-medium',
                    selectedPeminjaman.is_terlambat ? 'text-destructive' : 'text-foreground'
                  ]"
                >
                  {{ selectedPeminjaman.is_terlambat ? 'Terlambat' : 'Tepat Waktu' }}
                </p>
              </div>
            </div>
          </div>

          <div :class="fieldClass">
            <Label for="tanggal_kembali" :class="labelClass">
              Tanggal Kembali <span class="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="tanggal_kembali"
              v-model="form.tanggal_kembali"
              type="date"
              :class="controlClass"
              required
              :aria-invalid="!!first('tanggal_kembali')"
            />
            <p v-if="first('tanggal_kembali')" role="alert" :class="errorClass">
              {{ first('tanggal_kembali') }}
            </p>
          </div>
        </div>
      </section>

      <section v-if="selectedPeminjaman" :class="sectionClass" aria-labelledby="section-items">
        <div class="space-y-1">
          <h2 id="section-items" class="text-sm font-semibold text-foreground">Item Pengembalian</h2>
          <p :class="hintClass">Kondisi alat yang dikembalikan.</p>
        </div>

        <div class="min-w-0 space-y-3">
          <div v-if="loadingDetail" class="flex justify-center py-8">
            <Loader2 class="size-6 animate-spin text-muted-foreground" aria-hidden="true" />
          </div>

          <div v-else-if="form.items.length === 0" class="rounded-lg border border-dashed border-border p-8 text-center">
            <p class="text-sm text-muted-foreground">Semua item sudah dikembalikan</p>
          </div>

          <div
            v-else
            v-for="(item, index) in form.items"
            :key="index"
            class="space-y-3 rounded-lg border border-border bg-muted/30 p-3 sm:p-4"
          >
            <div class="flex items-start justify-between gap-3">
              <div class="flex-1">
                <p class="text-sm font-medium text-foreground">
                  {{ getDetailPeminjaman(item.detail_peminjaman_id)?.alat?.nama || '-' }}
                </p>
                <p class="text-xs text-muted-foreground">
                  {{ getDetailPeminjaman(item.detail_peminjaman_id)?.alat?.kode || '-' }} •
                  Sisa: {{ getDetailPeminjaman(item.detail_peminjaman_id)?.sisa || 0 }} unit
                </p>
              </div>
              <Button
                v-if="form.items.length > 1"
                type="button"
                variant="ghost"
                size="sm"
                @click="removeItem(index)"
                class="size-8 shrink-0 p-0 text-muted-foreground hover:text-destructive"
                aria-label="Hapus item"
              >
                <Trash2 class="size-4" aria-hidden="true" />
              </Button>
            </div>

            <div class="grid gap-3 sm:grid-cols-3">
              <div :class="fieldClass">
                <Label :for="`jumlah-${index}`" class="text-xs font-medium text-muted-foreground">
                  Jumlah <span class="text-destructive">*</span>
                </Label>
                <Input
                  :id="`jumlah-${index}`"
                  v-model.number="item.jumlah"
                  type="number"
                  min="1"
                  :max="getDetailPeminjaman(item.detail_peminjaman_id)?.sisa || 0"
                  class="h-10 text-sm"
                  :aria-invalid="!!first(`items.${index}.jumlah`)"
                />
                <p v-if="first(`items.${index}.jumlah`)" role="alert" :class="errorClass">
                  {{ first(`items.${index}.jumlah`) }}
                </p>
              </div>

              <div :class="fieldClass">
                <Label :for="`kondisi-${index}`" class="text-xs font-medium text-muted-foreground">
                  Kondisi <span class="text-destructive">*</span>
                </Label>
                <Select v-model="item.kondisi">
                  <SelectTrigger :id="`kondisi-${index}`" class="h-10 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in kondisiOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p v-if="first(`items.${index}.kondisi`)" role="alert" :class="errorClass">
                  {{ first(`items.${index}.kondisi`) }}
                </p>
              </div>

              <div :class="fieldClass">
                <Label class="text-xs font-medium text-muted-foreground">Denda</Label>
                <p class="flex h-10 items-center text-sm font-medium tabular-nums text-destructive">
                  {{ formatCurrency(calculateDenda(item.detail_peminjaman_id, item.jumlah)) }}
                </p>
              </div>
            </div>

            <div :class="fieldClass">
              <Label :for="`catatan-${index}`" class="text-xs font-medium text-muted-foreground">
                Catatan
              </Label>
              <Textarea
                :id="`catatan-${index}`"
                v-model="item.catatan"
                class="h-20 text-sm"
                placeholder="Catatan kondisi (opsional)"
              />
            </div>
          </div>

          <div v-if="selectedPeminjaman.is_terlambat && form.items.length > 0" class="rounded-lg border border-destructive/20 bg-destructive/5 p-3 sm:p-4">
            <div class="flex items-start justify-between gap-3">
              <div>
                <p class="text-sm font-medium text-foreground">Total Denda</p>
                <p class="text-xs text-muted-foreground">
                  {{ calculateHariTerlambat() }} hari terlambat
                </p>
              </div>
              <p class="text-lg font-semibold tabular-nums text-destructive">
                {{ formatCurrency(totalDenda) }}
              </p>
            </div>
          </div>
        </div>
      </section>

      <div class="flex flex-col-reverse gap-3 p-5 sm:flex-row sm:justify-end sm:p-8">
        <Button
          type="button"
          variant="outline"
          @click="router.push({ name: 'pengembalian.list' })"
          :disabled="saving"
          class="h-11 sm:h-10"
        >
          Batal
        </Button>
        <Button type="submit" :disabled="saving || !selectedPeminjaman" class="h-11 gap-1.5 sm:h-10">
          <Loader2 v-if="saving" class="size-4 animate-spin" aria-hidden="true" />
          Proses Pengembalian
        </Button>
      </div>
    </form>
  </div>
</template>
