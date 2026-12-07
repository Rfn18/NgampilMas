<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ShieldOff } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

const router = useRouter()
</script>

<template>
  <div class="flex min-h-screen items-center justify-center p-4">
    <Card class="w-full max-w-md text-center">
      <CardHeader>
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
          <ShieldOff class="h-8 w-8 text-destructive" />
        </div>
        <CardTitle>Akses Ditolak</CardTitle>
        <CardDescription>
          Anda tidak memiliki izin untuk mengakses halaman ini
        </CardDescription>
      </CardHeader>

      <CardContent>
        <p class="text-sm text-muted-foreground">
          Halaman yang Anda coba akses memerlukan hak akses khusus. Silakan hubungi administrator jika Anda merasa ini adalah kesalahan.
        </p>
      </CardContent>

      <CardFooter class="flex justify-center gap-2">
        <Button variant="outline" @click="router.back()">
          Kembali
        </Button>
        <Button @click="router.push({ name: 'dashboard' })">
          Ke Dashboard
        </Button>
      </CardFooter>
    </Card>
  </div>
</template>
