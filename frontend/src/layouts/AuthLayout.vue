<script setup lang="ts">
import { Boxes } from 'lucide-vue-next'

import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'

const route = useRoute()
const title = computed(() => (route.meta.title as string) ?? '')
const description = computed(() => (route.meta.description as string) ?? '')

// [SESUAIKAN] nama aplikasi & tagline
const APP_NAME = 'Inventaris Alat'
const TAGLINE = 'Kelola inventaris alat dengan rapi.'
const TAGLINE_DESC = 'Catat, pantau, dan atur seluruh alat Anda dalam satu tempat yang sederhana.'
const year = new Date().getFullYear()
</script>
<template>
  <div class="grid min-h-dvh bg-background text-foreground lg:grid-cols-2">
    <!-- Panel brand (desktop) -->
    <aside class="relative hidden flex-col justify-between overflow-hidden bg-foreground p-12 text-background lg:flex">
      <div
        class="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        aria-hidden="true"
      />

      <div class="relative flex items-center gap-3">
        <span class="grid size-9 place-items-center rounded-lg bg-background text-foreground">
          <Boxes class="size-5" aria-hidden="true" />
        </span>
        <!-- nama brand: Outfit -->
        <span class="font-heading text-2xl font-semibold tracking-tight">{{ APP_NAME }}</span>
      </div>

      <div class="relative max-w-md space-y-4">
        <!-- tagline: Outfit -->
        <p class="font-heading text-3xl font-semibold leading-tight tracking-tight">{{ TAGLINE }}</p>
        <!-- deskripsi: otomatis Poppins (font-sans dari body) -->
        <p class="text-sm leading-relaxed text-background/70">{{ TAGLINE_DESC }}</p>
      </div>

      <p class="relative text-xs text-background/50">&copy; {{ year }} {{ APP_NAME }}</p>
    </aside>

    <!-- Area form -->
    <main id="main-content" class="flex flex-col px-4 py-8 sm:px-6 lg:px-12">
      <!-- Brand (mobile) -->
      <div class="flex items-center gap-3 lg:hidden">
        <span class="grid size-8 place-items-center rounded-lg bg-foreground text-background">
          <Boxes class="size-4" aria-hidden="true" />
        </span>
        <span class="font-heading text-xl font-semibold tracking-tight">{{ APP_NAME }}</span>
      </div>

      <div class="flex flex-1 items-center justify-center py-10">
        <div class="w-full max-w-sm">
          <header class="mb-8 space-y-2">
            <!-- h1: otomatis Outfit dari base.css, tidak perlu class tambahan -->
            <h1 class="text-2xl font-semibold tracking-tight">{{ title }}</h1>
            <p v-if="description" class="text-sm text-muted-foreground">{{ description }}</p>
          </header>

          <RouterView />

          <p v-if="$slots.footer" class="mt-8 text-center text-sm text-muted-foreground">
            <slot name="footer" />
          </p>
        </div>
      </div>
    </main>
  </div>
</template>