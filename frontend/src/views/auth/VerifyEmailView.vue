<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue-sonner'
import { Loader2, CheckCircle2, XCircle } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/lib/http'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const id = computed(() => parseInt(route.params.id as string))
const hash = computed(() => route.params.hash as string)
const query = computed(() => ({
  expires: route.query.expires as string,
  signature: route.query.signature as string,
}))

const verifying = ref(true)
const success = ref(false)
const errorMessage = ref('')
const resending = ref(false)

async function verify() {
  verifying.value = true
  errorMessage.value = ''

  try {
    const response = await auth.verifyEmail(id.value, hash.value, query.value)
    success.value = true
    toast.success(response.message)
    // Refresh user data setelah verifikasi berhasil
    if (auth.user) {
      await auth.fetchMe()
    }
  } catch (e) {
    success.value = false
    errorMessage.value = getErrorMessage(e, 'Gagal memverifikasi email')
  } finally {
    verifying.value = false
  }
}

async function resend() {
  if (!auth.user || resending.value) return
  resending.value = true

  try {
    const response = await auth.resendVerification()
    toast.success(response.message)
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal mengirim ulang'))
  } finally {
    resending.value = false
  }
}

function goToDashboard() {
  router.push({ name: 'dashboard' })
}

onMounted(() => {
  verify()
})
</script>

<template>
  <div class="flex min-h-screen items-center justify-center p-4">
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Verifikasi Email</CardTitle>
        <CardDescription v-if="verifying">
          Memverifikasi email Anda...
        </CardDescription>
        <CardDescription v-else-if="success">
          Email Anda berhasil diverifikasi
        </CardDescription>
        <CardDescription v-else>
          Verifikasi gagal
        </CardDescription>
      </CardHeader>

      <CardContent>
        <!-- Loading state -->
        <div v-if="verifying" class="flex flex-col items-center justify-center py-8">
          <Loader2 class="h-12 w-12 animate-spin text-primary" />
          <p class="mt-4 text-sm text-muted-foreground">Mohon tunggu...</p>
        </div>

        <!-- Success state -->
        <div v-else-if="success" class="space-y-4">
          <div class="flex flex-col items-center justify-center py-8">
            <CheckCircle2 class="h-12 w-12 text-green-500" />
            <p class="mt-4 text-center text-sm text-muted-foreground">
              Email Anda telah berhasil diverifikasi. Anda sekarang dapat menggunakan semua fitur aplikasi.
            </p>
          </div>

          <Button v-if="auth.user" class="w-full" @click="goToDashboard">
            Lanjut ke Dashboard
          </Button>
          <Button v-else class="w-full" variant="outline" @click="router.push({ name: 'auth.login' })">
            Login
          </Button>
        </div>

        <!-- Error state -->
        <div v-else class="space-y-4">
          <div class="flex flex-col items-center justify-center py-8">
            <XCircle class="h-12 w-12 text-destructive" />
            <p class="mt-4 text-center text-sm text-destructive">
              {{ errorMessage }}
            </p>
          </div>

          <div v-if="auth.user" class="space-y-2">
            <Button class="w-full" :disabled="resending" @click="resend">
              <Loader2 v-if="resending" class="mr-2 h-4 w-4 animate-spin" />
              Kirim Ulang Tautan Verifikasi
            </Button>
            <Button variant="outline" class="w-full" @click="goToDashboard">
              Kembali ke Dashboard
            </Button>
          </div>
          <Button v-else variant="outline" class="w-full" @click="router.push({ name: 'auth.login' })">
            Login
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
