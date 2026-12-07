<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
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
const route = useRoute()
const auth = useAuthStore()

const form = ref({
  username: '',
  password: '',
})
const loading = ref(false)

const { setFromError, clear: clearErrors, first } = useFormErrors()

function getRedirect() {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//') ? target : '/dashboard'
}

async function handleSubmit() {
  if (loading.value) return
  clearErrors()
  loading.value = true

  try {
    await auth.login(form.value)
    toast.success('Berhasil masuk')
    router.push(getRedirect())
  } catch (e) {
    if (!setFromError(e)) {
      toast.error(getErrorMessage(e, 'Gagal masuk. Periksa username dan password Anda'))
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
          type="text"
          class="h-10"
          placeholder="nama pengguna"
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
        <div class="flex items-center justify-between">
          <Label for="password" class="text-sm font-medium">Password</Label>
          <RouterLink :to="{ name: 'auth.forgot' }" class="text-xs text-muted-foreground hover:text-foreground">
            Lupa password?
          </RouterLink>
        </div>
        <PasswordInput
          id="password"
          v-model="form.password"
          placeholder="Masukkan password"
          autocomplete="current-password"
          :invalid="!!first('password')"
          :describedby="first('password') ? 'password-error' : undefined"
        />
        <p v-if="first('password')" id="password-error" role="alert" class="text-sm text-destructive">
          {{ first('password') }}
        </p>
      </div>

      <Button type="submit" class="h-10 w-full gap-2" :disabled="loading">
        <Loader2 v-if="loading" class="size-4 animate-spin" aria-hidden="true" />
        {{ loading ? 'Memproses...' : 'Masuk' }}
      </Button>
    </form>

    <p class="text-center text-sm text-muted-foreground">
      Belum punya akun?
      <RouterLink
        to="/register"
        class="rounded font-medium text-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
      >
        Daftar
      </RouterLink>
    </p>
  </div>
</template>