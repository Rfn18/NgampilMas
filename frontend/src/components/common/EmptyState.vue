<script setup lang="ts">
import { Inbox } from 'lucide-vue-next'

defineProps<{
  title: string
  description?: string
}>()
</script>

<template>
  <div class="flex flex-col items-center justify-center px-4 py-2 text-center">
    <div
      class="mb-4 flex size-12 items-center justify-center rounded-full border border-border bg-muted/50 text-muted-foreground"
      aria-hidden="true"
    >
      <!-- Ganti ikon per halaman lewat slot #icon -->
      <slot name="icon">
        <Inbox class="size-5" />
      </slot>
    </div>

    <div class="space-y-1.5">
      <h3 class="text-base font-semibold tracking-tight text-foreground text-balance">
        {{ title }}
      </h3>
      <p
        v-if="description"
        class="mx-auto max-w-xs text-sm leading-relaxed text-muted-foreground text-pretty"
      >
        {{ description }}
      </p>
    </div>

    <div v-if="$slots.default" class="mt-5">
      <slot />
    </div>
  </div>
</template>