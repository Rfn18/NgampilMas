<script setup lang="ts">
import { ref, computed } from 'vue'
import { toast } from 'vue-sonner'
import { Mail, Loader2 } from 'lucide-vue-next'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/auth'
import { getErrorMessage } from '@/lib/http'

const auth = useAuthStore()

const needsVerification = computed(() => auth.user && !auth.user.email_verified_at)
const sending = ref(false)
const cooldown = ref(0)

let cooldownTimer: ReturnType<typeof setInterval> | null = null

function startCooldown() {
  cooldown.value = 60
  if (cooldownTimer) clearInterval(cooldownTimer)
  cooldownTimer = setInterval(() => {
    cooldown.value--
    if (cooldown.value <= 0 && cooldownTimer) {
      clearInterval(cooldownTimer)
      cooldownTimer = null
    }
  }, 1000)
}

async function resend() {
  if (sending.value || cooldown.value > 0) return
  sending.value = true

  try {
    const response = await auth.resendVerification()
    toast.success(response.message)
    startCooldown()
  } catch (e) {
    toast.error(getErrorMessage(e, 'Gagal mengirim ulang'))
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <Alert v-if="needsVerification" variant="default" class="border-amber-500/50 bg-amber-50 dark:bg-amber-950/20">
    <Mail class="h-4 w-4 text-amber-600 dark:text-amber-500" />
    <AlertTitle class="text-amber-900 dark:text-amber-200">Email Belum Diverifikasi</AlertTitle>
    <AlertDescription class="text-amber-800 dark:text-amber-300">
      <p class="text-sm">
        Silakan verifikasi email Anda untuk mengakses semua fitur. Periksa inbox Anda atau klik tombol di bawah untuk mengirim ulang.
      </p>
      <Button
        variant="outline"
        size="sm"
        class="mt-3 border-amber-600 text-amber-700 hover:bg-amber-100 hover:text-amber-900 dark:border-amber-500 dark:text-amber-400 dark:hover:bg-amber-950"
        :disabled="sending || cooldown > 0"
        @click="resend"
      >
        <Loader2 v-if="sending" class="mr-2 h-3 w-3 animate-spin" />
        {{ sending ? 'Mengirim...' : cooldown > 0 ? `Kirim Ulang (${cooldown}s)` : 'Kirim Ulang' }}
      </Button>
    </AlertDescription>
  </Alert>
</template>
