<!--
  POLA HALAMAN CRUD - USER (selaras dengan pola Kategori)

  Cara menyalin halaman ini untuk resource lain:
  1. Ganti semua referensi "User" dengan nama resource (mis. "Alat", "Kategori")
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
import { Plus, Pencil, Trash2, Loader2, CircleDot, UserCog} from 'lucide-vue-next'
import FilterSelect from '@/components/common/FilterSelect.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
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
import DataTable, { type DataTableColumn } from '@/components/common/DataTable.vue'
import FilterBar from '@/components/common/FilterBar.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import StatusBadge from '@/components/common/StatusBadge.vue'
import PasswordInput from '@/components/common/PasswordInput.vue'
import { usePagedList } from '@/composables/usePagedList'
import { useFormErrors } from '@/composables/useFormErrors'
import { useConfirm } from '@/composables/useConfirm'
// [POLA] ganti import API
import { getUsers, createUser, updateUser, deleteUser } from '@/api/users'
import type { User, UserPayload } from '@/types'
import { getErrorMessage } from '@/lib/http'
import { ROLE_LABELS } from '@/constants/roles'

// [POLA] ganti fetcher
const { items, loading, filters, reload, resetFilters, meta, setPage } = usePagedList<
  User,
  { role?: string; is_active?: string }
>(
  (params) =>
    getUsers({
      ...params,
      role: params.role === 'all' ? undefined : params.role,
      is_active: params.is_active === 'all' ? undefined : params.is_active === 'true',
    }),
  { initialFilters: { role: 'all', is_active: 'all' } }
)

// [POLA] ganti kolom
const columns: DataTableColumn[] = [
  { key: 'nama', label: 'Nama' },
  { key: 'username', label: 'Username' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'is_active', label: 'Status' },
  { key: 'actions', label: 'Aksi', class: 'w-24 text-right sm:w-28' },
]

const dialogOpen = ref(false)
const mode = ref<'create' | 'edit'>('create')
const editingId = ref<number | null>(null)
const saving = ref(false)

// [POLA] ganti field form sesuai payload
const form = ref<UserPayload>({
  nama: '',
  username: '',
  email: '',
  password: '',
  role: 'peminjam',
  no_telp: '',
  alamat: '',
  is_active: true,
})

const { errors, setFromError, clear: clearErrors, first } = useFormErrors()
const { confirm } = useConfirm()

const dialogTitle = computed(() => (mode.value === 'create' ? 'Tambah User' : 'Ubah User'))

const roleOptions = Object.entries(ROLE_LABELS).map(([value, label]) => ({ value, label }))
const statusOptions = [
  { value: 'all', label: 'Semua Status' },
  { value: 'true', label: 'Aktif' },
  { value: 'false', label: 'Nonaktif' },
]

// Dipakai agar empty state tahu apakah sedang mencari/memfilter atau memang kosong
const hasActiveFilter = computed(
  () => !!filters.q || filters.role !== 'all' || filters.is_active !== 'all'
)

function openCreateDialog() {
  mode.value = 'create'
  editingId.value = null
  resetForm()
  dialogOpen.value = true
}

function openEditDialog(item: User) {
  mode.value = 'edit'
  editingId.value = item.id
  // [POLA] sesuaikan mapping field
  form.value = {
    nama: item.nama,
    username: item.username,
    email: item.email,
    password: '',
    role: item.role,
    no_telp: item.no_telp ?? '',
    alamat: item.alamat ?? '',
    is_active: item.is_active,
  }
  clearErrors()
  dialogOpen.value = true
}

function resetForm() {
  // [POLA] reset field form
  form.value = {
    nama: '',
    username: '',
    email: '',
    password: '',
    role: 'peminjam',
    no_telp: '',
    alamat: '',
    is_active: true,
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
    const payload: Partial<UserPayload> = { ...form.value }

    // Jangan kirim password jika kosong saat edit
    if (mode.value === 'edit' && !payload.password) {
      delete payload.password
    }

    if (mode.value === 'create') {
      await createUser(payload as UserPayload)
      toast.success('User berhasil ditambahkan')
    } else {
      await updateUser(editingId.value!, payload)
      toast.success('User berhasil diubah')
    }
    // closeDialog() menolak menutup selama saving masih true
    saving.value = false
    closeDialog()
    reload()
  } catch (e) {
    if (!setFromError(e)) {
      toast.error(getErrorMessage(e, 'Gagal menyimpan user'))
    }
  } finally {
    saving.value = false
  }
}

async function handleDelete(item: User) {
  const confirmed = await confirm({
    title: 'Hapus User',
    description: `Apakah Anda yakin ingin menghapus user "${item.nama}"? Tindakan ini tidak dapat dibatalkan.`,
    confirmText: 'Hapus',
    destructive: true,
  })

  if (!confirmed) return

  try {
    // [POLA] ganti API call
    await deleteUser(item.id)
    toast.success('User berhasil dihapus')
    reload()
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal menghapus user'))
  }
}
</script>

<template>
  <div class="mx-auto w-full max-w-6xl space-y-4 sm:space-y-8">
    <!-- [POLA] ganti header -->
    <header class="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between sm:gap-5">
      <div class="space-y-1 sm:space-y-2">
        <h1
          class="text-xl font-semibold leading-tight tracking-tight text-foreground text-balance sm:text-3xl sm:leading-none"
        >
          User
        </h1>
        <p class="max-w-prose text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Kelola pengguna sistem beserta peran dan status akunnya.
        </p>
      </div>
      <Button
        class="h-11 w-full gap-2 rounded-lg pl-3.5 pr-4 font-medium shadow-sm sm:h-10 sm:w-auto"
        @click="openCreateDialog"
      >
        <Plus class="size-4" aria-hidden="true" />
        Tambah User
      </Button>
    </header>

    <div class="space-y-3">
      <FilterBar v-model:q="filters.q" :can-reset="hasActiveFilter" @reset="resetFilters">
        <FilterSelect
          v-model="filters.role"
          label="Filter role"
          all-label="Semua Role"
          :options="roleOptions"
        />
        <FilterSelect
          v-model="filters.is_active"
          label="Filter status"
          :options="statusOptions"
        />
      </FilterBar>

      <!-- [POLA] sesuaikan cell template dengan kolom -->
      <section
        class="overflow-hidden rounded-xl border border-border bg-card ring-1 ring-foreground/[0.03] sm:rounded-2xl"
        aria-label="Daftar user"
      >
        <!-- max-sm: merapatkan padding sel DataTable hanya di mobile -->
        <div class="scrollbar-modern overflow-x-auto max-sm:[&_td]:px-3 max-sm:[&_td]:py-2.5 max-sm:[&_th]:px-3">
          <DataTable
            :columns="columns"
            :rows="items"
            :loading="loading"
            :meta="meta"
            @update:page="setPage"
          >
            <template #cell-nama="{ row }">
              <div class="flex items-center gap-2 sm:gap-3">
                <span
                  class="flex size-7 shrink-0 select-none items-center justify-center rounded-md border border-border bg-muted/60 text-xs font-semibold uppercase tabular-nums text-muted-foreground sm:size-8"
                  aria-hidden="true"
                >
                  {{ row.nama?.trim().charAt(0) || '?' }}
                </span>
                <span class="text-[13px] font-medium tracking-tight text-foreground sm:text-sm">{{
                  row.nama
                }}</span>
              </div>
            </template>

            <template #cell-username="{ row }">
              <span class="text-[13px] text-muted-foreground sm:text-sm">{{ row.username }}</span>
            </template>

            <template #cell-email="{ row }">
              <span
                class="block max-w-56 truncate text-[13px] text-muted-foreground sm:text-sm"
                :title="row.email"
              >
                {{ row.email }}
              </span>
            </template>

            <template #cell-role="{ row }">
              <StatusBadge :value="row.role" type="role" />
            </template>

            <template #cell-is_active="{ row }">
              <StatusBadge :value="row.is_active" type="active" />
            </template>

            <template #cell-actions="{ row }">
              <div class="flex items-center justify-end gap-0.5">
                <Button
                  variant="ghost"
                  size="icon"
                  class="size-10 rounded-lg text-muted-foreground/70 transition-colors duration-150 hover:bg-muted hover:text-foreground motion-reduce:transition-none sm:size-9"
                  :aria-label="`Ubah user ${row.nama}`"
                  title="Ubah"
                  @click="openEditDialog(row)"
                >
                  <Pencil class="size-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  class="size-10 rounded-lg text-muted-foreground/70 transition-colors duration-150 hover:bg-destructive/10 hover:text-destructive motion-reduce:transition-none sm:size-9"
                  :aria-label="`Hapus user ${row.nama}`"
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
                  :title="hasActiveFilter ? 'User tidak ditemukan' : 'Belum ada user'"
                  :description="
                    hasActiveFilter
                      ? 'Coba kata kunci atau filter lain, atau atur ulang pencarian.'
                      : 'Tambahkan user pertama untuk mulai mengelola akses sistem.'
                  "
                />
                <Button
                  v-if="!hasActiveFilter"
                  variant="outline"
                  class="h-10 gap-2 rounded-lg"
                  @click="openCreateDialog"
                >
                  <Plus class="size-4" aria-hidden="true" />
                  Tambah User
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
        class="w-[calc(100vw-2rem)] max-w-lg gap-0 overflow-hidden rounded-2xl p-0 sm:w-full"
      >
        <form
          novalidate
          class="flex max-h-[calc(100dvh-2rem)] flex-col"
          @submit.prevent="handleSave"
        >
          <!-- pr-12 menyisakan ruang untuk tombol tutup (X) bawaan dialog -->
          <DialogHeader
            class="shrink-0 space-y-1 px-4 pb-3 pr-12 pt-4 text-left sm:px-6 sm:pb-4 sm:pr-14 sm:pt-6"
          >
            <DialogTitle class="text-base font-semibold tracking-tight text-balance sm:text-xl">
              {{ dialogTitle }}
            </DialogTitle>
            <DialogDescription
              class="text-[13px] leading-relaxed text-muted-foreground text-pretty sm:text-sm"
            >
              {{
                mode === 'create'
                  ? 'Lengkapi data berikut untuk membuat akun baru.'
                  : 'Perbarui data akun user ini.'
              }}
            </DialogDescription>
          </DialogHeader>

          <!-- Hanya bagian ini yang scroll; header dan footer tetap terlihat -->
          <div
            class="scrollbar-modern min-h-0 flex-1 space-y-3.5 overflow-y-auto px-4 pb-3 pt-1 sm:space-y-5 sm:px-6 sm:pb-6 sm:pt-2"
          >
            <div class="grid gap-3.5 sm:grid-cols-2 sm:gap-5">
              <div class="space-y-1.5 sm:space-y-2">
                <Label for="nama" class="text-[13px] font-medium sm:text-sm">
                  Nama Lengkap <span class="text-destructive" aria-hidden="true">*</span>
                  <span class="sr-only">(wajib diisi)</span>
                </Label>
                <!-- text-base di mobile mencegah iOS Safari zoom otomatis saat fokus -->
                <Input
                  id="nama"
                  v-model="form.nama"
                  class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                  placeholder="Masukkan nama lengkap"
                  autocomplete="name"
                  enterkeyhint="next"
                  required
                  :aria-invalid="!!first('nama')"
                  :aria-describedby="first('nama') ? 'nama-error' : undefined"
                />
                <p
                  v-if="first('nama')"
                  id="nama-error"
                  role="alert"
                  class="text-[13px] text-destructive sm:text-sm"
                >
                  {{ first('nama') }}
                </p>
              </div>

              <div class="space-y-1.5 sm:space-y-2">
                <Label for="username" class="text-[13px] font-medium sm:text-sm">
                  Username <span class="text-destructive" aria-hidden="true">*</span>
                  <span class="sr-only">(wajib diisi)</span>
                </Label>
                <Input
                  id="username"
                  v-model="form.username"
                  class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                  placeholder="Masukkan username"
                  autocomplete="username"
                  autocapitalize="none"
                  enterkeyhint="next"
                  required
                  :aria-invalid="!!first('username')"
                  :aria-describedby="first('username') ? 'username-error' : undefined"
                />
                <p
                  v-if="first('username')"
                  id="username-error"
                  role="alert"
                  class="text-[13px] text-destructive sm:text-sm"
                >
                  {{ first('username') }}
                </p>
              </div>
            </div>

            <div class="space-y-1.5 sm:space-y-2">
              <Label for="email" class="text-[13px] font-medium sm:text-sm">
                Email <span class="text-destructive" aria-hidden="true">*</span>
                <span class="sr-only">(wajib diisi)</span>
              </Label>
              <Input
                id="email"
                v-model="form.email"
                type="email"
                inputmode="email"
                class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                placeholder="email@example.com"
                autocomplete="email"
                enterkeyhint="next"
                required
                :aria-invalid="!!first('email')"
                :aria-describedby="first('email') ? 'email-error' : undefined"
              />
              <p
                v-if="first('email')"
                id="email-error"
                role="alert"
                class="text-[13px] text-destructive sm:text-sm"
              >
                {{ first('email') }}
              </p>
            </div>

            <div class="space-y-1.5 sm:space-y-2">
              <Label
                for="password"
                class="flex items-baseline justify-between gap-2 text-[13px] font-medium sm:text-sm"
              >
                <span>
                  Password
                  <template v-if="mode === 'create'">
                    <span class="text-destructive" aria-hidden="true">*</span>
                    <span class="sr-only">(wajib diisi)</span>
                  </template>
                </span>
                <span v-if="mode === 'edit'" class="text-xs font-normal text-muted-foreground">
                  Kosongkan jika tidak diubah
                </span>
              </Label>
              <PasswordInput
                id="password"
                v-model="form.password"
                class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                :placeholder="
                  mode === 'create' ? 'Masukkan password' : 'Kosongkan jika tidak diubah'
                "
                autocomplete="new-password"
                :invalid="!!first('password')"
                :aria-describedby="first('password') ? 'password-error' : undefined"
              />
              <p
                v-if="first('password')"
                id="password-error"
                role="alert"
                class="text-[13px] text-destructive sm:text-sm"
              >
                {{ first('password') }}
              </p>
            </div>

            <div class="grid gap-3.5 sm:grid-cols-2 sm:gap-5">
              <div class="space-y-1.5 sm:space-y-2">
                <Label for="role" class="text-[13px] font-medium sm:text-sm">
                  Role <span class="text-destructive" aria-hidden="true">*</span>
                  <span class="sr-only">(wajib diisi)</span>
                </Label>
                <Select v-model="form.role">
                  <SelectTrigger
                    id="role"
                    class="h-11 rounded-lg text-base sm:text-sm"
                    :aria-invalid="!!first('role')"
                    :aria-describedby="first('role') ? 'role-error' : undefined"
                  >
                    <SelectValue placeholder="Pilih role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem v-for="opt in roleOptions" :key="opt.value" :value="opt.value">
                      {{ opt.label }}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <p
                  v-if="first('role')"
                  id="role-error"
                  role="alert"
                  class="text-[13px] text-destructive sm:text-sm"
                >
                  {{ first('role') }}
                </p>
              </div>

              <div class="space-y-1.5 sm:space-y-2">
                <Label
                  for="no_telp"
                  class="flex items-baseline justify-between gap-2 text-[13px] font-medium sm:text-sm"
                >
                  No. Telepon
                  <span class="text-xs font-normal text-muted-foreground">Opsional</span>
                </Label>
                <Input
                  id="no_telp"
                  v-model="form.no_telp"
                  type="tel"
                  inputmode="tel"
                  class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                  placeholder="08xx xxxx xxxx"
                  autocomplete="tel"
                  enterkeyhint="next"
                  :aria-invalid="!!first('no_telp')"
                  :aria-describedby="first('no_telp') ? 'no_telp-error' : undefined"
                />
                <p
                  v-if="first('no_telp')"
                  id="no_telp-error"
                  role="alert"
                  class="text-[13px] text-destructive sm:text-sm"
                >
                  {{ first('no_telp') }}
                </p>
              </div>
            </div>

            <div class="space-y-1.5 sm:space-y-2">
              <Label
                for="alamat"
                class="flex items-baseline justify-between gap-2 text-[13px] font-medium sm:text-sm"
              >
                Alamat
                <span class="text-xs font-normal text-muted-foreground">Opsional</span>
              </Label>
              <Textarea
                id="alamat"
                v-model="form.alamat"
                class="min-h-20 resize-none rounded-lg text-base leading-relaxed placeholder:text-sm sm:min-h-24 sm:text-sm"
                placeholder="Masukkan alamat"
                rows="3"
                :aria-invalid="!!first('alamat')"
                :aria-describedby="first('alamat') ? 'alamat-error' : undefined"
              />
              <p
                v-if="first('alamat')"
                id="alamat-error"
                role="alert"
                class="text-[13px] text-destructive sm:text-sm"
              >
                {{ first('alamat') }}
              </p>
            </div>

            <!-- Switch dibungkus kartu border agar area sentuh luas dan konsisten dengan field lain -->
            <div class="space-y-1.5">
              <div
                class="flex items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 px-3 py-2.5 sm:px-4 sm:py-3"
              >
                <div class="space-y-0.5">
                  <Label for="is_active" class="cursor-pointer text-[13px] font-medium sm:text-sm"
                    >Akun Aktif</Label
                  >
                  <p class="text-xs text-muted-foreground">
                    User nonaktif tidak dapat masuk ke sistem.
                  </p>
                </div>
                <Switch
                  id="is_active"
                  v-model:checked="form.is_active"
                  :aria-invalid="!!first('is_active')"
                />
              </div>
              <p
                v-if="first('is_active')"
                role="alert"
                class="text-[13px] text-destructive sm:text-sm"
              >
                {{ first('is_active') }}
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
              <Loader2
                v-if="saving"
                class="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              {{ saving ? 'Menyimpan…' : 'Simpan' }}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>
