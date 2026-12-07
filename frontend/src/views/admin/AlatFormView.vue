<!--
  POLA HALAMAN FORM - ALAT (tambah/ubah)

  Halaman form terpisah (bukan dialog). Route:
  - /admin/alat/baru      -> mode create
  - /admin/alat/:id/ubah  -> mode edit

  Catatan FormData:
  - Multipart tidak terbaca pada PUT, jadi update pakai POST + _method=PUT
  - Boolean dikirim sebagai '1'/'0' (aturan boolean Laravel)
  - Jika foto tidak diganti, JANGAN kirim key foto
-->

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import { ArrowLeft, Loader2 } from 'lucide-vue-next'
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
import { Switch } from '@/components/ui/switch'
import ImageUpload from '@/components/common/ImageUpload.vue'
import { useFormErrors } from '@/composables/useFormErrors'
import { createAlat, updateAlat, getAlatById } from '@/api/alat'
import { getKategori } from '@/api/kategori'
import type { AlatPayload, KondisiAlat } from '@/types'
import { getErrorMessage } from '@/lib/http'
import { KONDISI_ALAT_LABELS } from '@/constants/status'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => !!route.params.id)
const alatId = computed(() => (isEdit.value ? parseInt(route.params.id as string) : null))

const saving = ref(false)
const loadingData = ref(false)
const existingFotoUrl = ref<string | null>(null)
const fotoFile = ref<File | null>(null)

const form = ref<AlatPayload>({
  kategori_id: 0,
  kode: '',
  nama: '',
  deskripsi: '',
  stok_total: 0,
  kondisi: 'baik',
  tarif_denda_per_hari: 0,
  is_active: true,
})

const { setFromError, clear: clearErrors, first } = useFormErrors()

// Load kategori untuk dropdown
const kategoriList = ref<{ id: number; nama: string }[]>([])

const kondisiOptions = Object.entries(KONDISI_ALAT_LABELS).map(([value, label]) => ({
  value,
  label,
}))

// Kelas yang dipakai berulang
const sectionClass = 'grid gap-5 p-5 sm:p-8 md:grid-cols-[13rem_1fr] md:gap-10'
const fieldClass = 'space-y-2'
const labelClass = 'text-sm font-medium text-foreground'
const controlClass =
  'h-11 w-full rounded-lg text-base shadow-none sm:h-10 sm:text-sm'
const selectClass = `${controlClass} data-[size=default]:h-11 sm:data-[size=default]:h-10`
const errorClass = 'text-[13px] text-destructive'
const hintClass = 'text-xs leading-relaxed text-muted-foreground'

async function loadKategori() {
  try {
    const result = await getKategori()
    kategoriList.value = result.data
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal memuat kategori'))
  }
}

async function loadAlat() {
  if (!isEdit.value || !alatId.value) return

  loadingData.value = true
  try {
    const alat = await getAlatById(alatId.value)
    form.value = {
      kategori_id: alat.kategori?.id || 0,
      kode: alat.kode,
      nama: alat.nama,
      deskripsi: alat.deskripsi || '',
      stok_total: alat.stok_total,
      kondisi: alat.kondisi,
      tarif_denda_per_hari: parseFloat(alat.tarif_denda_per_hari) || 0,
      is_active: alat.is_active,
    }
    existingFotoUrl.value = alat.foto_url
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal memuat data alat'))
    router.push({ name: 'admin.alat' })
  } finally {
    loadingData.value = false
  }
}

function handleFotoChange(file: File | null) {
  fotoFile.value = file
}

async function handleSubmit() {
  if (saving.value) return
  clearErrors()
  saving.value = true

  try {
    const payload: AlatPayload = {
      ...form.value,
      foto: fotoFile.value || undefined,
    }

    if (isEdit.value && alatId.value) {
      await updateAlat(alatId.value, payload)
      toast.success('Alat berhasil diubah')
    } else {
      await createAlat(payload)
      toast.success('Alat berhasil ditambahkan')
    }

    router.push({ name: 'admin.alat' })
  } catch (e) {
    if (!setFromError(e)) {
      toast.error(getErrorMessage(e, 'Gagal menyimpan alat'))
    }
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await loadKategori()
  await loadAlat()
})
</script>

<template>
  <div class="mx-auto w-full max-w-4xl space-y-6">
    <header class="space-y-3">
      <RouterLink
        :to="{ name: 'admin.alat' }"
        class="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-1 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:min-h-8"
      >
        <ArrowLeft class="size-4" aria-hidden="true" />
        Kembali ke daftar alat
      </RouterLink>
      <div class="space-y-1">
        <h1 class="text-2xl font-semibold tracking-tight text-foreground">
          {{ isEdit ? 'Ubah Alat' : 'Tambah Alat' }}
        </h1>
        <p class="text-sm text-muted-foreground">
          {{ isEdit ? 'Perbarui informasi alat ini.' : 'Lengkapi data untuk menambahkan alat baru.' }}
        </p>
      </div>
    </header>

    <div v-if="loadingData" role="status" class="flex justify-center py-24">
      <Loader2
        class="size-6 animate-spin text-muted-foreground motion-reduce:animate-none"
        aria-hidden="true"
      />
      <span class="sr-only">Memuat data alat</span>
    </div>

    <form
      v-else
      novalidate
      class="divide-y divide-border rounded-xl border border-border bg-card"
      @submit.prevent="handleSubmit"
    >
      <!-- Informasi alat -->
      <section :class="sectionClass" aria-labelledby="section-info">
        <div class="space-y-1">
          <h2 id="section-info" class="text-sm font-semibold text-foreground">Informasi alat</h2>
          <p :class="hintClass">Data utama yang tampil di katalog.</p>
        </div>

        <div class="min-w-0 space-y-5">
          <div :class="fieldClass">
            <Label for="nama" :class="labelClass">
              Nama alat <span class="text-destructive" aria-hidden="true">*</span>
            </Label>
            <Input
              id="nama"
              v-model="form.nama"
              :class="controlClass"
              placeholder="Masukkan nama alat"
              autocomplete="off"
              required
              :aria-invalid="!!first('nama')"
              :aria-describedby="first('nama') ? 'nama-error' : undefined"
            />
            <p v-if="first('nama')" id="nama-error" role="alert" :class="errorClass">
              {{ first('nama') }}
            </p>
          </div>

          <div class="grid items-start gap-5 sm:grid-cols-2">
            <div :class="fieldClass">
              <Label for="kode" :class="labelClass">
                Kode alat <span class="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="kode"
                v-model="form.kode"
                :class="controlClass"
                placeholder="ALAT-001"
                autocomplete="off"
                required
                :aria-invalid="!!first('kode')"
                :aria-describedby="first('kode') ? 'kode-error' : undefined"
              />
              <p v-if="first('kode')" id="kode-error" role="alert" :class="errorClass">
                {{ first('kode') }}
              </p>
            </div>

            <div :class="fieldClass">
              <Label for="kategori_id" :class="labelClass">
                Kategori <span class="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Select v-model="form.kategori_id">
                <SelectTrigger
                  id="kategori_id"
                  :class="selectClass"
                  aria-required="true"
                  :aria-invalid="!!first('kategori_id')"
                  :aria-describedby="first('kategori_id') ? 'kategori_id-error' : undefined"
                >
                  <SelectValue placeholder="Pilih kategori" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="k in kategoriList" :key="k.id" :value="k.id">
                    {{ k.nama }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p
                v-if="first('kategori_id')"
                id="kategori_id-error"
                role="alert"
                :class="errorClass"
              >
                {{ first('kategori_id') }}
              </p>
            </div>
          </div>

          <div :class="fieldClass">
            <Label for="deskripsi" :class="labelClass">
              Deskripsi
              <span class="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <Textarea
              id="deskripsi"
              v-model="form.deskripsi"
              class="min-h-28 resize-y rounded-lg text-base leading-relaxed shadow-none sm:text-sm"
              placeholder="Spesifikasi, kelengkapan, atau catatan penting"
              :aria-invalid="!!first('deskripsi')"
              :aria-describedby="first('deskripsi') ? 'deskripsi-error' : undefined"
            />
            <p v-if="first('deskripsi')" id="deskripsi-error" role="alert" :class="errorClass">
              {{ first('deskripsi') }}
            </p>
          </div>
        </div>
      </section>

      <!-- Foto -->
      <section :class="sectionClass" aria-labelledby="section-foto">
        <div class="space-y-1">
          <h2 id="section-foto" class="text-sm font-semibold text-foreground">Foto</h2>
          <p :class="hintClass">Bantu peminjam mengenali alat.</p>
        </div>
        <div class="min-w-0">
          <ImageUpload
            :existing-url="existingFotoUrl"
            :error="first('foto')"
            label="Foto alat"
            @update:file="handleFotoChange"
          />
        </div>
      </section>

      <!-- Stok & kondisi -->
      <section :class="sectionClass" aria-labelledby="section-stok">
        <div class="space-y-1">
          <h2 id="section-stok" class="text-sm font-semibold text-foreground">Stok & kondisi</h2>
          <p :class="hintClass">Ketersediaan dan aturan denda.</p>
        </div>

        <div class="min-w-0 space-y-5">
          <div class="grid items-start gap-5 sm:grid-cols-2">
            <div :class="fieldClass">
              <Label for="stok_total" :class="labelClass">
                Stok total <span class="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Input
                id="stok_total"
                v-model.number="form.stok_total"
                type="number"
                inputmode="numeric"
                min="0"
                :class="[controlClass, 'tabular-nums']"
                required
                :aria-invalid="!!first('stok_total')"
                :aria-describedby="first('stok_total') ? 'stok_total-error' : 'stok_total-hint'"
              />
              <p
                v-if="first('stok_total')"
                id="stok_total-error"
                role="alert"
                :class="errorClass"
              >
                {{ first('stok_total') }}
              </p>
              <p v-else id="stok_total-hint" :class="hintClass">
                {{ isEdit ? 'Memengaruhi stok tersedia.' : 'Stok tersedia akan sama dengan stok total.' }}
              </p>
            </div>

            <div :class="fieldClass">
              <Label for="kondisi" :class="labelClass">
                Kondisi <span class="text-destructive" aria-hidden="true">*</span>
              </Label>
              <Select v-model="form.kondisi">
                <SelectTrigger
                  id="kondisi"
                  :class="selectClass"
                  aria-required="true"
                  :aria-invalid="!!first('kondisi')"
                  :aria-describedby="first('kondisi') ? 'kondisi-error' : undefined"
                >
                  <SelectValue placeholder="Pilih kondisi" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem
                    v-for="opt in kondisiOptions"
                    :key="opt.value"
                    :value="opt.value as KondisiAlat"
                  >
                    {{ opt.label }}
                  </SelectItem>
                </SelectContent>
              </Select>
              <p v-if="first('kondisi')" id="kondisi-error" role="alert" :class="errorClass">
                {{ first('kondisi') }}
              </p>
            </div>
          </div>

          <div :class="fieldClass">
            <Label for="tarif_denda_per_hari" :class="labelClass">
              Tarif denda per hari
              <span class="font-normal text-muted-foreground">(opsional)</span>
            </Label>
            <div class="relative sm:max-w-[calc(50%-0.625rem)]">
              <span
                class="pointer-events-none absolute inset-y-0 left-3 flex items-center text-sm text-muted-foreground"
                aria-hidden="true"
              >
                Rp
              </span>
              <Input
                id="tarif_denda_per_hari"
                v-model.number="form.tarif_denda_per_hari"
                type="number"
                inputmode="decimal"
                min="0"
                step="0.01"
                :class="[controlClass, 'pl-10 tabular-nums']"
                :aria-invalid="!!first('tarif_denda_per_hari')"
                :aria-describedby="first('tarif_denda_per_hari') ? 'tarif-error' : undefined"
              />
            </div>
            <p
              v-if="first('tarif_denda_per_hari')"
              id="tarif-error"
              role="alert"
              :class="errorClass"
            >
              {{ first('tarif_denda_per_hari') }}
            </p>
          </div>
        </div>
      </section>

      <!-- Status -->
      <section :class="sectionClass" aria-labelledby="section-status">
        <h2 id="section-status" class="text-sm font-semibold text-foreground">Status</h2>
        <div class="min-w-0 space-y-2">
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1">
              <Label for="is_active" :class="[labelClass, 'cursor-pointer']">Alat aktif</Label>
              <p id="is_active-hint" :class="hintClass">
                Alat nonaktif tidak muncul di katalog peminjam.
              </p>
            </div>
            <Switch
              id="is_active"
              v-model:checked="form.is_active"
              aria-describedby="is_active-hint"
              :aria-invalid="!!first('is_active')"
            />
          </div>
          <p v-if="first('is_active')" role="alert" :class="errorClass">
            {{ first('is_active') }}
          </p>
        </div>
      </section>

      <!-- Aksi -->
      <div
        class="flex flex-col-reverse gap-2 rounded-b-xl bg-muted/30 px-5 py-4 sm:flex-row sm:justify-end sm:px-8"
      >
        <Button
          variant="ghost"
          class="h-11 rounded-lg sm:h-10"
          :class="{ 'pointer-events-none opacity-50': saving }"
          as-child
        >
          <RouterLink :to="{ name: 'admin.alat' }">Batal</RouterLink>
        </Button>
        <Button type="submit" class="h-11 gap-2 rounded-lg sm:h-10 sm:min-w-32" :disabled="saving">
          <Loader2
            v-if="saving"
            class="size-4 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />
          {{ saving ? 'Menyimpan…' : 'Simpan alat' }}
        </Button>
      </div>
    </form>
  </div>
</template>