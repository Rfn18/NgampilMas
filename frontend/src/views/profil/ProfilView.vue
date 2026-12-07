<!--
  POLA HALAMAN PROFIL

  Header identitas + dua bagian: ubah data profil dan ubah password.
  - Setelah ubah profil sukses, auth.user diperbarui dari respons.
  - Setelah ubah password sukses, field dikosongkan.
  - Tombol simpan nonaktif selama belum ada perubahan.
-->

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'vue-sonner'
import { Loader2, Save, KeyRound } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import PasswordInput from '@/components/common/PasswordInput.vue'
import { useFormErrors } from '@/composables/useFormErrors'
import { useAuthStore } from '@/stores/auth'
import { updateProfile, changePassword } from '@/api/auth'
import { getErrorMessage } from '@/lib/http'
import { ROLE_LABELS } from '@/constants/roles'
import type { Role } from '@/types'

const auth = useAuthStore()

const profileForm = ref({
  nama: '',
  no_telp: '',
  alamat: '',
})
const savingProfile = ref(false)

const passwordForm = ref({
  current_password: '',
  password: '',
  password_confirmation: '',
})
const savingPassword = ref(false)
const confirmError = ref('')

const {
  setFromError: setProfileErrors,
  clear: clearProfileErrors,
  first: firstProfile,
} = useFormErrors()

const {
  setFromError: setPasswordErrors,
  clear: clearPasswordErrors,
  first: firstPassword,
} = useFormErrors()

const roleLabel = computed(() => {
  const role = auth.user?.role as Role | undefined
  return role ? (ROLE_LABELS[role] ?? role) : '-'
})

const initials = computed(() => {
  const name = (auth.user?.nama || auth.user?.username || '').trim()
  if (!name) return '?'
  const parts = name.split(/\s+/)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? '') : ''))
    .toUpperCase()
})

const profileDirty = computed(
  () =>
    profileForm.value.nama !== (auth.user?.nama ?? '') ||
    profileForm.value.no_telp !== (auth.user?.no_telp ?? '') ||
    profileForm.value.alamat !== (auth.user?.alamat ?? ''),
)

const passwordFilled = computed(
  () =>
    !!passwordForm.value.current_password &&
    !!passwordForm.value.password &&
    !!passwordForm.value.password_confirmation,
)

function fillProfileForm() {
  profileForm.value = {
    nama: auth.user?.nama ?? '',
    no_telp: auth.user?.no_telp ?? '',
    alamat: auth.user?.alamat ?? '',
  }
}

async function handleSaveProfile() {
  if (savingProfile.value) return
  clearProfileErrors()
  savingProfile.value = true

  try {
    const updated = await updateProfile({
      nama: profileForm.value.nama,
      no_telp: profileForm.value.no_telp,
      alamat: profileForm.value.alamat,
    })
    auth.user = updated
    toast.success('Profil berhasil diperbarui')
  } catch (e) {
    if (!setProfileErrors(e)) {
      toast.error(getErrorMessage(e, 'Gagal memperbarui profil'))
    }
  } finally {
    savingProfile.value = false
  }
}

async function handleChangePassword() {
  if (savingPassword.value) return
  clearPasswordErrors()
  confirmError.value = ''

  if (passwordForm.value.password !== passwordForm.value.password_confirmation) {
    confirmError.value = 'Konfirmasi password tidak sama'
    return
  }

  savingPassword.value = true

  try {
    const response = await changePassword(passwordForm.value)
    toast.success(response.message)
    passwordForm.value = {
      current_password: '',
      password: '',
      password_confirmation: '',
    }
  } catch (e) {
    if (!setPasswordErrors(e)) {
      toast.error(getErrorMessage(e, 'Gagal mengubah password'))
    }
  } finally {
    savingPassword.value = false
  }
}

onMounted(() => {
  fillProfileForm()
})
</script>

<template>
  <div class="mx-auto w-full max-w-4xl space-y-8 sm:space-y-10">
    <!-- Header identitas -->
    <header class="flex items-center gap-4">
      <div
        class="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-semibold tracking-wide text-primary-foreground sm:size-16 sm:text-xl"
        aria-hidden="true"
      >
        {{ initials }}
      </div>
      <div class="min-w-0 space-y-1">
        <h1 class="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
          {{ auth.user?.nama || 'Profil' }}
        </h1>
        <p class="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground sm:text-sm">
          <span class="truncate">@{{ auth.user?.username ?? '-' }}</span>
          <span class="text-border" aria-hidden="true">•</span>
          <span
            class="inline-flex items-center rounded-full border bg-muted/50 px-2 py-0.5 text-xs font-medium text-foreground"
          >
            {{ roleLabel }}
          </span>
        </p>
      </div>
    </header>

    <!-- Ubah Profil -->
    <section
      aria-labelledby="profil-heading"
      class="grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10"
    >
      <div class="space-y-1">
        <h2 id="profil-heading" class="text-base font-semibold text-foreground">Data Diri</h2>
        <p class="text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Informasi ini digunakan untuk identitas akun Anda.
        </p>
      </div>

      <Card class="gap-0 overflow-hidden py-0 shadow-none">
        <form novalidate @submit.prevent="handleSaveProfile">
          <CardContent class="space-y-5 p-5 sm:p-6">
            <div class="space-y-2">
              <Label for="nama" class="text-[13px] font-medium sm:text-sm">
                Nama Lengkap <span class="text-destructive" aria-hidden="true">*</span>
                <span class="sr-only">(wajib diisi)</span>
              </Label>
              <Input
                id="nama"
                v-model="profileForm.nama"
                class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                placeholder="Masukkan nama lengkap"
                autocomplete="name"
                required
                :aria-invalid="!!firstProfile('nama')"
                :aria-describedby="firstProfile('nama') ? 'profil-nama-error' : undefined"
              />
              <p
                v-if="firstProfile('nama')"
                id="profil-nama-error"
                role="alert"
                class="text-[13px] text-destructive sm:text-sm"
              >
                {{ firstProfile('nama') }}
              </p>
            </div>

            <div class="space-y-2">
              <Label for="no_telp" class="text-[13px] font-medium sm:text-sm">No. Telepon</Label>
              <Input
                id="no_telp"
                v-model="profileForm.no_telp"
                type="tel"
                inputmode="tel"
                class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                placeholder="08xx xxxx xxxx"
                autocomplete="tel"
                :aria-invalid="!!firstProfile('no_telp')"
                :aria-describedby="firstProfile('no_telp') ? 'profil-telp-error' : undefined"
              />
              <p
                v-if="firstProfile('no_telp')"
                id="profil-telp-error"
                role="alert"
                class="text-[13px] text-destructive sm:text-sm"
              >
                {{ firstProfile('no_telp') }}
              </p>
            </div>

            <div class="space-y-2">
              <Label for="alamat" class="text-[13px] font-medium sm:text-sm">Alamat</Label>
              <Textarea
                id="alamat"
                v-model="profileForm.alamat"
                class="min-h-24 resize-none rounded-lg text-base leading-relaxed placeholder:text-sm sm:text-sm"
                placeholder="Masukkan alamat"
                rows="3"
                :aria-invalid="!!firstProfile('alamat')"
                :aria-describedby="firstProfile('alamat') ? 'profil-alamat-error' : undefined"
              />
              <p
                v-if="firstProfile('alamat')"
                id="profil-alamat-error"
                role="alert"
                class="text-[13px] text-destructive sm:text-sm"
              >
                {{ firstProfile('alamat') }}
              </p>
            </div>
          </CardContent>

          <div
            class="flex items-center justify-end border-t bg-muted/30 px-5 py-3 sm:px-6"
          >
            <Button
              type="submit"
              class="h-11 w-full gap-2 rounded-lg font-medium sm:h-10 sm:w-auto sm:min-w-36"
              :disabled="savingProfile || !profileDirty"
            >
              <Loader2
                v-if="savingProfile"
                class="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              <Save v-else class="size-4" aria-hidden="true" />
              {{ savingProfile ? 'Menyimpan…' : 'Simpan Perubahan' }}
            </Button>
          </div>
        </form>
      </Card>
    </section>

    <div class="border-t" role="separator" />

    <!-- Ubah Password -->
    <section
      aria-labelledby="password-heading"
      class="grid gap-4 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10"
    >
      <div class="space-y-1">
        <h2 id="password-heading" class="text-base font-semibold text-foreground">Keamanan</h2>
        <p class="text-[13px] leading-relaxed text-muted-foreground sm:text-sm">
          Gunakan password yang kuat dan tidak dipakai di tempat lain.
        </p>
      </div>

      <Card class="gap-0 overflow-hidden py-0 shadow-none">
        <form novalidate @submit.prevent="handleChangePassword">
          <CardContent class="space-y-5 p-5 sm:p-6">
            <div class="space-y-2">
              <Label for="current_password" class="text-[13px] font-medium sm:text-sm">
                Password Saat Ini <span class="text-destructive" aria-hidden="true">*</span>
                <span class="sr-only">(wajib diisi)</span>
              </Label>
              <PasswordInput
                id="current_password"
                v-model="passwordForm.current_password"
                class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                placeholder="Masukkan password saat ini"
                autocomplete="current-password"
                :invalid="!!firstPassword('current_password')"
                :aria-describedby="
                  firstPassword('current_password') ? 'current-password-error' : undefined
                "
              />
              <p
                v-if="firstPassword('current_password')"
                id="current-password-error"
                role="alert"
                class="text-[13px] text-destructive sm:text-sm"
              >
                {{ firstPassword('current_password') }}
              </p>
            </div>

            <div class="grid gap-5 sm:grid-cols-2">
              <div class="space-y-2">
                <Label for="password" class="text-[13px] font-medium sm:text-sm">
                  Password Baru <span class="text-destructive" aria-hidden="true">*</span>
                  <span class="sr-only">(wajib diisi)</span>
                </Label>
                <PasswordInput
                  id="password"
                  v-model="passwordForm.password"
                  class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                  placeholder="Minimal 8 karakter"
                  autocomplete="new-password"
                  :invalid="!!firstPassword('password')"
                  :aria-describedby="
                    firstPassword('password') ? 'new-password-error' : 'new-password-hint'
                  "
                />
                <p
                  v-if="firstPassword('password')"
                  id="new-password-error"
                  role="alert"
                  class="text-[13px] text-destructive sm:text-sm"
                >
                  {{ firstPassword('password') }}
                </p>
                <p
                  v-else
                  id="new-password-hint"
                  class="text-xs text-muted-foreground sm:text-[13px]"
                >
                  Gunakan kombinasi huruf, angka, dan simbol.
                </p>
              </div>

              <div class="space-y-2">
                <Label for="password_confirmation" class="text-[13px] font-medium sm:text-sm">
                  Konfirmasi Password <span class="text-destructive" aria-hidden="true">*</span>
                  <span class="sr-only">(wajib diisi)</span>
                </Label>
                <PasswordInput
                  id="password_confirmation"
                  v-model="passwordForm.password_confirmation"
                  class="h-11 rounded-lg text-base placeholder:text-sm sm:text-sm"
                  placeholder="Ulangi password baru"
                  autocomplete="new-password"
                  :invalid="!!confirmError"
                  :aria-describedby="confirmError ? 'password-confirm-error' : undefined"
                  @update:model-value="confirmError = ''"
                />
                <p
                  v-if="confirmError"
                  id="password-confirm-error"
                  role="alert"
                  class="text-[13px] text-destructive sm:text-sm"
                >
                  {{ confirmError }}
                </p>
              </div>
            </div>
          </CardContent>

          <div
            class="flex items-center justify-end border-t bg-muted/30 px-5 py-3 sm:px-6"
          >
            <Button
              type="submit"
              class="h-11 w-full gap-2 rounded-lg font-medium sm:h-10 sm:w-auto sm:min-w-40"
              :disabled="savingPassword || !passwordFilled"
            >
              <Loader2
                v-if="savingPassword"
                class="size-4 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
              />
              <KeyRound v-else class="size-4" aria-hidden="true" />
              {{ savingPassword ? 'Menyimpan…' : 'Ubah Password' }}
            </Button>
          </div>
        </form>
      </Card>
    </section>
  </div>
</template>