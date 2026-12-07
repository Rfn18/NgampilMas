<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Ban,
  Pencil,
  Trash2,
  Loader2,
} from 'lucide-vue-next'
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
import StatusBadge from '@/components/common/StatusBadge.vue'
import { useAuthStore } from '@/stores/auth'
import { useConfirm } from '@/composables/useConfirm'
import { useFormErrors } from '@/composables/useFormErrors'
import {
  getPeminjamanById,
  approvePeminjaman,
  rejectPeminjaman,
  cancelPeminjaman,
  deletePeminjaman,
} from '@/api/peminjaman'
import type { Peminjaman } from '@/types'
import { formatDate } from '@/lib/format'
import { getErrorMessage } from '@/lib/http'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const { confirm } = useConfirm()
const { errors, setFromError, clear: clearErrors, first } = useFormErrors()

const peminjaman = ref<Peminjaman | null>(null)
const loading = ref(true)
const processing = ref(false)
const rejectDialogOpen = ref(false)
const rejectNote = ref('')

const id = computed(() => Number(route.params.id))

const canApprove = computed(
  () =>
    peminjaman.value?.status === 'diajukan' &&
    (auth.user?.role === 'petugas' || auth.user?.role === 'admin')
)

const canReject = computed(
  () =>
    peminjaman.value?.status === 'diajukan' &&
    (auth.user?.role === 'petugas' || auth.user?.role === 'admin')
)

const canCancel = computed(
  () =>
    peminjaman.value?.status === 'diajukan' &&
    auth.user?.id === peminjaman.value?.peminjam?.id
)

const canEdit = computed(
  () => peminjaman.value?.status === 'diajukan' && auth.user?.role === 'admin'
)

const canDelete = computed(() => auth.user?.role === 'admin')

const sectionClass = 'space-y-3 p-5 sm:space-y-4 sm:p-8'
const labelClass = 'text-xs font-medium uppercase tracking-wide text-muted-foreground'
const valueClass = 'text-sm text-foreground sm:text-base'

async function load() {
  loading.value = true
  try {
    peminjaman.value = await getPeminjamanById(id.value)
  } catch (err) {
    toast.error(getErrorMessage(err))
    router.push({ name: 'peminjaman.list' })
  } finally {
    loading.value = false
  }
}

async function handleApprove() {
  const ok = await confirm({
    title: 'Setujui Peminjaman',
    description: 'Peminjaman ini akan disetujui dan peminjam dapat mengambil alat.',
  })
  if (!ok) return

  processing.value = true
  try {
    await approvePeminjaman(id.value)
    toast.success('Peminjaman disetujui')
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    processing.value = false
  }
}

function openRejectDialog() {
  rejectNote.value = ''
  clearErrors()
  rejectDialogOpen.value = true
}

async function handleReject() {
  if (!rejectNote.value.trim()) {
    errors.value = { catatan_petugas: ['Catatan wajib diisi'] }
    return
  }

  processing.value = true
  try {
    await rejectPeminjaman(id.value, rejectNote.value)
    toast.success('Peminjaman ditolak')
    rejectDialogOpen.value = false
    await load()
  } catch (err) {
    setFromError(err)
    if (!errors.value) toast.error(getErrorMessage(err))
  } finally {
    processing.value = false
  }
}

async function handleCancel() {
  const ok = await confirm({
    title: 'Batalkan Peminjaman',
    description: 'Peminjaman ini akan dibatalkan dan tidak dapat diproses.',
    destructive: true,
  })
  if (!ok) return

  processing.value = true
  try {
    await cancelPeminjaman(id.value)
    toast.success('Peminjaman dibatalkan')
    await load()
  } catch (err) {
    toast.error(getErrorMessage(err))
  } finally {
    processing.value = false
  }
}

async function handleDelete() {
  const ok = await confirm({
    title: 'Hapus Peminjaman',
    description: 'Data peminjaman akan dihapus permanen. Tindakan ini tidak dapat dibatalkan.',
    destructive: true,
  })
  if (!ok) return

  processing.value = true
  try {
    await deletePeminjaman(id.value)
    toast.success('Peminjaman dihapus')
    router.push({ name: 'peminjaman.list' })
  } catch (err) {
    toast.error(getErrorMessage(err))
    processing.value = false
  }
}

function editPeminjaman() {
  router.push({ name: 'peminjaman.edit', params: { id: id.value } })
}

onMounted(load)
</script>

<template>
  <div class="mx-auto w-full max-w-5xl space-y-4 sm:space-y-8">
    <header class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-5">
      <div class="space-y-2 sm:space-y-3">
        <RouterLink
          :to="{ name: 'peminjaman.list' }"
          class="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft class="size-4" aria-hidden="true" />
          Kembali ke daftar peminjaman
        </RouterLink>
        <div class="space-y-1">
          <h1 class="text-2xl font-semibold tracking-tight text-foreground">
            Detail Peminjaman
          </h1>
          <p v-if="peminjaman" class="text-sm text-muted-foreground">
            {{ peminjaman.kode }}
          </p>
        </div>
      </div>

      <div v-if="!loading && peminjaman" class="flex flex-wrap gap-2">
        <Button
          v-if="canApprove"
          @click="handleApprove"
          :disabled="processing"
          size="sm"
          class="gap-1.5"
        >
          <CheckCircle2 v-if="!processing" class="size-4" aria-hidden="true" />
          <Loader2 v-else class="size-4 animate-spin" aria-hidden="true" />
          Setujui
        </Button>
        <Button
          v-if="canReject"
          @click="openRejectDialog"
          :disabled="processing"
          size="sm"
          variant="destructive"
          class="gap-1.5"
        >
          <XCircle class="size-4" aria-hidden="true" />
          Tolak
        </Button>
        <Button
          v-if="canCancel"
          @click="handleCancel"
          :disabled="processing"
          size="sm"
          variant="outline"
          class="gap-1.5"
        >
          <Ban class="size-4" aria-hidden="true" />
          Batalkan
        </Button>
        <Button
          v-if="canEdit"
          @click="editPeminjaman"
          size="sm"
          variant="outline"
          class="gap-1.5"
        >
          <Pencil class="size-4" aria-hidden="true" />
          Ubah
        </Button>
        <Button
          v-if="canDelete"
          @click="handleDelete"
          :disabled="processing"
          size="sm"
          variant="outline"
          class="gap-1.5"
        >
          <Trash2 class="size-4" aria-hidden="true" />
          Hapus
        </Button>
      </div>
    </header>

    <div v-if="loading" role="status" class="flex justify-center py-24">
      <Loader2
        class="size-6 animate-spin text-muted-foreground motion-reduce:animate-none"
        aria-hidden="true"
      />
      <span class="sr-only">Memuat data peminjaman</span>
    </div>

    <div v-else-if="peminjaman" class="space-y-4 sm:space-y-6">
      <div class="divide-y divide-border rounded-xl border border-border bg-card">
        <section :class="sectionClass" aria-labelledby="section-info">
          <div class="flex items-start justify-between gap-4">
            <h2 id="section-info" class="text-sm font-semibold text-foreground">
              Informasi Peminjaman
            </h2>
            <StatusBadge :value="peminjaman.status" type="status" />
          </div>

          <div class="grid gap-4 sm:grid-cols-2 sm:gap-6">
            <div class="space-y-1">
              <p :class="labelClass">Peminjam</p>
              <p :class="valueClass">{{ peminjaman.peminjam?.nama || '-' }}</p>
            </div>

            <div class="space-y-1">
              <p :class="labelClass">Tanggal Pengajuan</p>
              <p :class="valueClass">{{ formatDate(peminjaman.tanggal_pengajuan) }}</p>
            </div>

            <div class="space-y-1">
              <p :class="labelClass">Tanggal Pinjam</p>
              <p :class="valueClass">{{ formatDate(peminjaman.tanggal_pinjam) }}</p>
            </div>

            <div class="space-y-1">
              <p :class="labelClass">Jatuh Tempo</p>
              <div class="flex items-center gap-2">
                <p :class="valueClass">{{ formatDate(peminjaman.tanggal_jatuh_tempo) }}</p>
                <span
                  v-if="peminjaman.is_terlambat"
                  class="text-xs font-medium text-destructive"
                >
                  • Terlambat
                </span>
              </div>
            </div>

            <div v-if="peminjaman.keperluan" class="space-y-1 sm:col-span-2">
              <p :class="labelClass">Keperluan</p>
              <p :class="valueClass">{{ peminjaman.keperluan }}</p>
            </div>

            <div v-if="peminjaman.catatan_petugas" class="space-y-1 sm:col-span-2">
              <p :class="labelClass">Catatan Petugas</p>
              <p :class="valueClass">{{ peminjaman.catatan_petugas }}</p>
            </div>

            <div v-if="peminjaman.petugas" class="space-y-1">
              <p :class="labelClass">Diproses Oleh</p>
              <p :class="valueClass">{{ peminjaman.petugas.nama }}</p>
            </div>

            <div v-if="peminjaman.disetujui_at" class="space-y-1">
              <p :class="labelClass">Waktu Disetujui</p>
              <p :class="valueClass">{{ formatDate(peminjaman.disetujui_at) }}</p>
            </div>
          </div>
        </section>

        <section :class="sectionClass" aria-labelledby="section-items">
          <h2 id="section-items" class="text-sm font-semibold text-foreground">
            Detail Alat
          </h2>

          <div class="space-y-2">
            <div
              v-for="item in peminjaman.detail"
              :key="item.id"
              class="flex items-start justify-between gap-4 rounded-lg border border-border bg-muted/30 p-3 sm:p-4"
            >
              <div class="min-w-0 flex-1 space-y-0.5">
                <p class="text-sm font-medium text-foreground sm:text-base">
                  {{ item.alat?.nama || '-' }}
                </p>
                <p class="text-xs text-muted-foreground sm:text-sm">
                  {{ item.alat?.kode || '-' }}
                </p>
              </div>
              <div class="shrink-0 text-right">
                <p class="text-sm font-semibold tabular-nums text-foreground">
                  {{ item.jumlah }} unit
                </p>
                <p v-if="item.jumlah_dikembalikan > 0" class="text-xs text-muted-foreground">
                  {{ item.jumlah_dikembalikan }} dikembalikan
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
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
