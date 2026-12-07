<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Loader2 } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import PasswordInput from '@/components/common/PasswordInput.vue'
import { useFormErrors } from '@/composables/useFormErrors'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/lib/http'

const router = useRouter()
const auth = useAuthStore()

// [SESUAIKAN] field sesuai payload backend
const form = ref({
  username: '',
  nama: '',
  email: '',
  password: '',
  password_confirmation: '',
})
const loading = ref(false)
const confirmError = ref('')

const { setFromError, clear: clearErrors, first } = useFormErrors()

async function handleSubmit() {
  if (loading.value) return
  clearErrors()
  confirmError.value = ''

  if (form.value.password !== form.value.password_confirmation) {
    confirmError.value = 'Konfirmasi password tidak sama'
    return
  }

  loading.value = true

  try {
    await auth.register(form.value)
    toast.success('Akun berhasil dibuat. Silakan verifikasi email Anda')
    router.push('/dashboard')
  } catch (e) {
    if (!setFromError(e)) {
      toast.error(getErrorMessage(e, 'Gagal membuat akun'))
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="space-y-5">
    <form class="space-y-5" novalidate @submit.prevent="handleSubmit">
      <div class="space-y-2">
        <Label for="username" class="text-sm font-medium">Username</Label>
        <Input
          id="username"
          v-model="form.username"
          class="h-10"
          placeholder="Username Anda"
          autocomplete="username"
          required
          :aria-invalid="!!first('username')"
          :aria-describedby="first('username') ? 'username-error' : undefined"
        />
        <p v-if="first('username')" id="username-error" role="alert" class="text-sm text-destructive">
          {{ first('username') }}
        </p>
      </div>
      <div class="space-y-2">
        <Label for="nama" class="text-sm font-medium">Nama lengkap</Label>
        <Input
          id="nama"
          v-model="form.nama"
          class="h-10"
          placeholder="Nama Anda"
          autocomplete="name"
          required
          :aria-invalid="!!first('nama')"
          :aria-describedby="first('nama') ? 'nama-error' : undefined"
        />
        <p v-if="first('nama')" id="nama-error" role="alert" class="text-sm text-destructive">
          {{ first('nama') }}
        </p>
      </div>

      <div class="space-y-2">
        <Label for="email" class="text-sm font-medium">Email</Label>
        <Input
          id="email"
          v-model="form.email"
          type="email"
          class="h-10"
          placeholder="nama@email.com"
          autocomplete="email"
          required
          :aria-invalid="!!first('email')"
          :aria-describedby="first('email') ? 'email-error' : undefined"
        />
        <p v-if="first('email')" id="email-error" role="alert" class="text-sm text-destructive">
          {{ first('email') }}
        </p>
      </div>

      <div class="space-y-2">
        <Label for="password" class="text-sm font-medium">Password</Label>
        <PasswordInput
          id="password"
          v-model="form.password"
          placeholder="Buat password"
          autocomplete="new-password"
          :invalid="!!first('password')"
          :describedby="first('password') ? 'password-error' : undefined"
        />
        <p v-if="first('password')" id="password-error" role="alert" class="text-sm text-destructive">
          {{ first('password') }}
        </p>
      </div>

      <div class="space-y-2">
        <Label for="password_confirmation" class="text-sm font-medium">Konfirmasi password</Label>
        <PasswordInput
          id="password_confirmation"
          v-model="form.password_confirmation"
          placeholder="Ulangi password"
          autocomplete="new-password"
          :invalid="!!(confirmError || first('password_confirmation'))"
          :describedby="confirmError || first('password_confirmation') ? 'confirm-error' : undefined"
        />
        <p
          v-if="confirmError || first('password_confirmation')"
          id="confirm-error"
          role="alert"
          class="text-sm text-destructive"
        >
          {{ confirmError || first('password_confirmation') }}
        </p>
      </div>

      <Button type="submit" class="h-10 w-full gap-2" :disabled="loading">
        <Loader2 v-if="loading" class="size-4 animate-spin" aria-hidden="true" />
        {{ loading ? 'Memproses...' : 'Daftar' }}
      </Button>
    </form>

    <p class="text-center text-sm text-muted-foreground">
      Sudah punya akun?
      <RouterLink
        to="/login"
        class="rounded font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        Masuk
      </RouterLink>
    </p>
    </div>
</template>