<script setup lang="ts">
import { useRouter } from 'vue-router'
import { FileQuestion } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

const router = useRouter()
</script>

<template>
  <div class="flex min-h-screen items-center justify-center p-4">
    <Card class="w-full max-w-md text-center">
      <CardHeader>
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <FileQuestion class="h-8 w-8 text-muted-foreground" />
        </div>
        <CardTitle>Halaman Tidak Ditemukan</CardTitle>
        <CardDescription>
          Halaman yang Anda cari tidak ada atau telah dipindahkan
        </CardDescription>
      </CardHeader>

      <CardContent>
        <p class="text-sm text-muted-foreground">
          Pastikan URL yang Anda masukkan benar, atau gunakan menu navigasi untuk menemukan apa yang Anda cari.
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
