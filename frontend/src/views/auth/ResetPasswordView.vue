<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import { Loader2, ArrowLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import PasswordInput from '@/components/common/PasswordInput.vue'
import { useFormErrors } from '@/composables/useFormErrors'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/lib/http'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const token = computed(() => route.params.token as string)
const emailFromQuery = computed(() => route.query.email as string | undefined)

const isInvalid = computed(() => !token.value || !emailFromQuery.value)

const form = ref({
  token: token.value,
  email: emailFromQuery.value || '',
  password: '',
  password_confirmation: '',
})
const loading = ref(false)
const confirmError = ref('')

const { setFromError, clear: clearErrors, first } = useFormErrors()

onMounted(() => {
  if (isInvalid.value) {
    toast.error('Tautan reset password tidak valid')
  }
})

async function handleSubmit() {
  if (loading.value || isInvalid.value) return
  clearErrors()
  confirmError.value = ''

  if (form.value.password !== form.value.password_confirmation) {
    confirmError.value = 'Konfirmasi password tidak sama'
    return
  }

  loading.value = true

  try {
    const response = await auth.resetPassword(form.value)
    toast.success(response.message)
    router.push({ name: 'auth.login' })
  } catch (e) {
    if (!setFromError(e)) {
      toast.error(getErrorMessage(e, 'Gagal reset password'))
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center p-4">
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Reset Password</CardTitle>
        <CardDescription>
          Masukkan password baru untuk akun Anda
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div v-if="isInvalid" class="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
          <p class="font-medium">Tautan tidak valid</p>
          <p class="mt-1">Tautan reset password tidak lengkap atau sudah kedaluwarsa.</p>
          <RouterLink :to="{ name: 'auth.forgot' }" class="mt-2 inline-block underline">
            Minta tautan baru
          </RouterLink>
        </div>

        <form v-else class="space-y-4" novalidate @submit.prevent="handleSubmit">
          <div class="space-y-2">
            <Label for="email">Email</Label>
            <Input
              id="email"
              v-model="form.email"
              type="email"
              readonly
              class="bg-muted"
            />
          </div>

          <div class="space-y-2">
            <Label for="password">Password Baru</Label>
            <PasswordInput
              id="password"
              v-model="form.password"
              placeholder="Masukkan password baru"
              autocomplete="new-password"
              :invalid="!!first('password')"
            />
            <p v-if="first('password')" class="text-sm text-destructive">
              {{ first('password') }}
            </p>
          </div>

          <div class="space-y-2">
            <Label for="password_confirmation">Konfirmasi Password</Label>
            <PasswordInput
              id="password_confirmation"
              v-model="form.password_confirmation"
              placeholder="Masukkan ulang password"
              autocomplete="new-password"
              :invalid="!!confirmError"
            />
            <p v-if="confirmError" class="text-sm text-destructive">
              {{ confirmError }}
            </p>
          </div>

          <Button type="submit" class="w-full" :disabled="loading">
            <Loader2 v-if="loading" class="mr-2 h-4 w-4 animate-spin" />
            Reset Password
          </Button>
        </form>
      </CardContent>

      <CardFooter>
        <RouterLink :to="{ name: 'auth.login' }" class="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft class="mr-1 h-4 w-4" />
          Kembali ke Login
        </RouterLink>
      </CardFooter>
    </Card>
  </div>
</template>
