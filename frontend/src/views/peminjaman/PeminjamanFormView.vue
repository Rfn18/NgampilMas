<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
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
import { useAuthStore } from '@/stores/auth'
import {
  createPeminjaman,
  updatePeminjaman,
  getPeminjamanById,
} from '@/api/peminjaman'
import { getAlat } from '@/api/alat'
import { getUsers } from '@/api/users'
import type { PeminjamanPayload, Alat, User } from '@/types'
import { getErrorMessage } from '@/lib/http'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const isEdit = computed(() => !!route.params.id)
const peminjamanId = computed(() => (isEdit.value ? parseInt(route.params.id as string) : null))
const isAdmin = computed(() => auth.user?.role === 'admin')

const saving = ref(false)
const loadingData = ref(false)

const form = ref<PeminjamanPayload & { peminjam_id?: number }>({
  tanggal_pinjam: '',
  tanggal_jatuh_tempo: '',
  keperluan: '',
  items: [],
  peminjam_id: undefined,
})

const { setFromError, clear: clearErrors, first } = useFormErrors()

const alatList = ref<Alat[]>([])
const peminjamList = ref<User[]>([])

const sectionClass = 'grid gap-5 p-5 sm:p-8 md:grid-cols-[13rem_1fr] md:gap-10'
const fieldClass = 'space-y-2'
const labelClass = 'text-sm font-medium text-foreground'
const controlClass = 'h-11 w-full rounded-lg text-base shadow-none sm:h-10 sm:text-sm'
const selectClass = `${controlClass} data-[size=default]:h-11 sm:data-[size=default]:h-10`
const errorClass = 'text-[13px] text-destructive'
const hintClass = 'text-xs leading-relaxed text-muted-foreground'

async function loadAlat() {
  try {
    const result = await getAlat({ per_page: 100 })
    alatList.value = result.data.filter((a) => a.is_active && a.stok_tersedia > 0)
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal memuat daftar alat'))
  }
}

async function loadPeminjam() {
  if (!isAdmin.value) return
  try {
    const result = await getUsers({ role: 'peminjam', is_active: true, per_page: 100 })
    peminjamList.value = result.data
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal memuat daftar peminjam'))
  }
}

async function loadPeminjaman() {
  if (!isEdit.value || !peminjamanId.value) return

  loadingData.value = true
  try {
    const p = await getPeminjamanById(peminjamanId.value)
    form.value = {
      tanggal_pinjam: p.tanggal_pinjam,
      tanggal_jatuh_tempo: p.tanggal_jatuh_tempo,
      keperluan: p.keperluan || '',
      items: p.detail?.map((d) => ({ alat_id: d.alat!.id, jumlah: d.jumlah })) || [],
      peminjam_id: p.peminjam?.id,
    }
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal memuat data peminjaman'))
    router.push({ name: 'peminjaman.list' })
  } finally {
    loadingData.value = false
  }
}

function addItem() {
  form.value.items.push({ alat_id: 0, jumlah: 1 })
}

function removeItem(index: number) {
  form.value.items.splice(index, 1)
}

function getAlatStokTersedia(alatId: number): number {
  const alat = alatList.value.find((a) => a.id === alatId)
  return alat?.stok_tersedia || 0
}

async function handleSubmit() {
  clearErrors()

  if (form.value.items.length === 0) {
    toast.error('Tambahkan minimal satu alat')
    return
  }

  const payload: PeminjamanPayload & { peminjam_id?: number } = {
    tanggal_pinjam: form.value.tanggal_pinjam,
    tanggal_jatuh_tempo: form.value.tanggal_jatuh_tempo,
    keperluan: form.value.keperluan || undefined,
    items: form.value.items,
  }

  if (isAdmin.value && form.value.peminjam_id) {
    payload.peminjam_id = form.value.peminjam_id
  }

  saving.value = true
  try {
    if (isEdit.value && peminjamanId.value) {
      await updatePeminjaman(peminjamanId.value, payload)
      toast.success('Peminjaman berhasil diubah')
    } else {
      await createPeminjaman(payload as PeminjamanPayload)
      toast.success('Peminjaman berhasil diajukan')
    }
    router.push({ name: 'peminjaman.list' })
  } catch (e) {
    setFromError(e)
    if (!first('tanggal_pinjam') && !first('items')) {
      toast.error(getErrorMessage(e, 'Gagal menyimpan peminjaman'))
    }
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await Promise.all([loadAlat(), loadPeminjam()])
  await loadPeminjaman()
  if (!isEdit.value && form.value.items.length === 0) {
    addItem()
  }
})
</script>

<template>
  <div class="mx-auto w-full max-w-4xl space-y-4 sm:space-y-8">
    <header class="space-y-2 sm:space-y-3">
      <RouterLink
        :to="{ name: 'peminjaman.list' }"
        class="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft class="size-4" aria-hidden="true" />
        Kembali ke daftar peminjaman
      </RouterLink>
      <div class="space-y-1">
        <h1 class="text-2xl font-semibold tracking-tight text-foreground">
          {{ isEdit ? 'Ubah Peminjaman' : 'Ajukan Peminjaman' }}
        </h1>
        <p class="text-sm text-muted-foreground">
          {{
            isEdit
              ? 'Perbarui informasi peminjaman ini.'
              : 'Lengkapi data untuk mengajukan peminjaman alat.'
          }}
        </p>
      </div>
    </header>

    <div v-if="loadingData" role="status" class="flex justify-center py-24">
      <Loader2
        class="size-6 animate-spin text-muted-foreground motion-reduce:animate-none"
        aria-hidden="true"
      />
      <span class="sr-only">Memuat data peminjaman</span>
    </div>

    <form
      v-else
      novalidate
      class="divide-y divide-border rounded-xl border border-border bg-card"
      @submit.prevent="handleSubmit"
    >
      <section :class="sectionClass" aria-labelledby="section-info">
        <div class="space-y-1">
          <h2 id="section-info" class="text-sm font-semibold text-foreground">
            Informasi Peminjaman
          </h2>
          <p :class="hintClass">Tanggal dan keperluan peminjaman.</p>
        </div>

        <div class="min-w-0 space-y-5">
          <div v-if="isAdmin" :class="fieldClass">
            <Label for="peminjam_id" :class="labelClass">
              Peminjam <span class="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Select v-model="form.peminjam_id">
              <SelectTrigger
                id="peminjam_id"
                :class="selectClass"
                :aria-invalid="!!first('peminjam_id')"
              >
                <SelectValue placeholder="Pilih peminjam" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="p in peminjamList" :key="p.id" :value="p.id">
                  {{ p.nama }} ({{ p.username }})
                </SelectItem>
              </SelectContent>
            </Select>
            <p v-if="first('peminjam_id')" role="alert" :class="errorClass">
              {{ first('peminjam_id') }}
            </p>
          </div>

          <div class="grid items-start gap-5 sm:grid-cols-2">
            <div :class="fieldClass">
              <Label for="tanggal_pinjam" :class="labelClass">
                Tanggal Pinjam <span class="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="tanggal_pinjam"
                v-model="form.tanggal_pinjam"
                type="date"
                :class="controlClass"
                required
                :aria-invalid="!!first('tanggal_pinjam')"
              />
              <p v-if="first('tanggal_pinjam')" role="alert" :class="errorClass">
                {{ first('tanggal_pinjam') }}
              </p>
            </div>

            <div :class="fieldClass">
              <Label for="tanggal_jatuh_tempo" :class="labelClass">
                Jatuh Tempo <span class="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="tanggal_jatuh_tempo"
                v-model="form.tanggal_jatuh_tempo"
                type="date"
                :class="controlClass"
                required
                :aria-invalid="!!first('tanggal_jatuh_tempo')"
              />
              <p v-if="first('tanggal_jatuh_tempo')" role="alert" :class="errorClass">
                {{ first('tanggal_jatuh_tempo') }}
              </p>
            </div>
          </div>

          <div :class="fieldClass">
            <Label for="keperluan" :class="labelClass">Keperluan</Label>
            <Textarea
              id="keperluan"
              v-model="form.keperluan"
              :class="controlClass"
              placeholder="Jelaskan keperluan peminjaman (opsional)"
              rows="3"
              :aria-invalid="!!first('keperluan')"
            />
            <p v-if="first('keperluan')" role="alert" :class="errorClass">
              {{ first('keperluan') }}
            </p>
          </div>
        </div>
      </section>

      <section :class="sectionClass" aria-labelledby="section-items">
        <div class="space-y-1">
          <h2 id="section-items" class="text-sm font-semibold text-foreground">Alat</h2>
          <p :class="hintClass">Pilih alat yang ingin dipinjam.</p>
        </div>

        <div class="min-w-0 space-y-3">
          <div
            v-for="(item, index) in form.items"
            :key="index"
            class="flex flex-col gap-3 rounded-lg border border-border bg-muted/30 p-3 sm:flex-row sm:items-start sm:p-4"
          >
            <div class="grid flex-1 gap-3 sm:grid-cols-[1fr_auto]">
              <div :class="fieldClass">
                <Label :for="`alat-${index}`" class="text-xs font-medium text-muted-foreground">
                  Alat <span class="text-destructive">*</span>
                </Label>
                <Select v-model="item.alat_id">
                  <SelectTrigger
                    :id="`alat-${index}`"
                    class="h-10 text-sm"
                    :aria-invalid="!!first(`items.${index}.alat_id`)"
                  >
                    <SelectValue placeholder="Pilih alat" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="alat in alatList" :key="alat.id" :value="alat.id">
                      {{ alat.nama }} ({{ alat.kode }}) – Tersedia: {{ alat.stok_tersedia }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p v-if="first(`items.${index}.alat_id`)" role="alert" :class="errorClass">
                  {{ first(`items.${index}.alat_id`) }}
                </p>
              </div>

              <div :class="fieldClass">
                <Label :for="`jumlah-${index}`" class="text-xs font-medium text-muted-foreground">
                  Jumlah <span class="text-destructive">*</span>
                </Label>
                <Input
                  :id="`jumlah-${index}`"
                  v-model.number="item.jumlah"
                  type="number"
                  min="1"
                  :max="getAlatStokTersedia(item.alat_id)"
                  class="h-10 w-full text-sm sm:w-24"
                  :aria-invalid="!!first(`items.${index}.jumlah`)"
                />
                <p v-if="first(`items.${index}.jumlah`)" role="alert" :class="errorClass">
                  {{ first(`items.${index}.jumlah`) }}
                </p>
              </div>
            </div>

            <Button
              v-if="form.items.length > 1"
              type="button"
              variant="ghost"
              size="sm"
              @click="removeItem(index)"
              class="size-10 shrink-0 self-start p-0 text-muted-foreground hover:text-destructive sm:self-center"
              aria-label="Hapus item"
            >
              <Trash2 class="size-4" aria-hidden="true" />
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            @click="addItem"
            class="w-full gap-1.5 sm:w-auto"
          >
            <Plus class="size-4" aria-hidden="true" />
            Tambah Alat
          </Button>

          <p v-if="first('items')" role="alert" :class="errorClass">
            {{ first('items') }}
          </p>
        </div>
      </section>

      <div class="flex flex-col-reverse gap-3 p-5 sm:flex-row sm:justify-end sm:p-8">
        <Button
          type="button"
          variant="outline"
          @click="router.push({ name: 'peminjaman.list' })"
          :disabled="saving"
          class="h-11 sm:h-10"
        >
          Batal
        </Button>
        <Button type="submit" :disabled="saving" class="h-11 gap-1.5 sm:h-10">
          <Loader2 v-if="saving" class="size-4 animate-spin" aria-hidden="true" />
          {{ isEdit ? 'Simpan Perubahan' : 'Ajukan Peminjaman' }}
        </Button>
      </div>
    </form>
  </div>
</template>
