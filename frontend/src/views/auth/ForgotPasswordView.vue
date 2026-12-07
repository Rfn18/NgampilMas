<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { toast } from 'vue-sonner'
import { Loader2, ArrowLeft } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useFormErrors } from '@/composables/useFormErrors'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/lib/http'

const auth = useAuthStore()

const form = ref({
  email: '',
})
const loading = ref(false)
const sent = ref(false)
const cooldown = ref(0)

const { setFromError, clear: clearErrors, first } = useFormErrors()

let cooldownTimer: ReturnType<typeof setInterval> | null = null

function startCooldown() {
  cooldown.value = 60
  cooldownTimer = setInterval(() => {
    cooldown.value--
    if (cooldown.value <= 0 && cooldownTimer) {
      clearInterval(cooldownTimer)
      cooldownTimer = null
    }
  }, 1000)
}

async function handleSubmit() {
  if (loading.value || cooldown.value > 0) return
  clearErrors()
  loading.value = true

  try {
    const response = await auth.forgotPassword(form.value)
    sent.value = true
    toast.success(response.message)
    startCooldown()
  } catch (e) {
    if (!setFromError(e)) {
      toast.error(getErrorMessage(e, 'Gagal mengirim tautan reset password'))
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
        <CardTitle>Lupa Password</CardTitle>
        <CardDescription>
          Masukkan email Anda dan kami akan mengirimkan tautan untuk reset password
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
          <div class="space-y-2">
            <Label for="email">Email</Label>
            <Input
              id="email"
              v-model="form.email"
              type="email"
              placeholder="email@example.com"
              autocomplete="email"
              required
              :aria-invalid="!!first('email')"
              :disabled="sent && cooldown > 0"
            />
            <p v-if="first('email')" class="text-sm text-destructive">
              {{ first('email') }}
            </p>
          </div>

          <Button
            type="submit"
            class="w-full"
            :disabled="loading || (sent && cooldown > 0)"
          >
            <Loader2 v-if="loading" class="mr-2 h-4 w-4 animate-spin" />
            {{ sent && cooldown > 0 ? `Kirim ulang dalam ${cooldown}s` : 'Kirim Tautan Reset' }}
          </Button>
        </form>

        <div v-if="sent" class="mt-4 rounded-md bg-muted p-3 text-sm text-muted-foreground">
          Jika email terdaftar, tautan reset password telah dikirim. Periksa inbox Anda.
        </div>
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
