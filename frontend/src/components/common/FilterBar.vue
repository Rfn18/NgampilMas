<script setup lang="ts">
import { Search, X, RotateCcw } from 'lucide-vue-next'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const model = defineModel<string>('q', { default: '' })

defineEmits<{
  reset: []
}>()
</script>

<template>
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex flex-1 flex-wrap items-center gap-2">
      <div class="relative w-full sm:max-w-xs">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          v-model="model"
          type="search"
          placeholder="Cari…"
          aria-label="Cari"
          autocomplete="off"
          class="h-10 rounded-lg bg-card pl-9 pr-9 [&::-webkit-search-cancel-button]:appearance-none"
        />
        <button
          v-if="model"
          type="button"
          class="absolute right-1.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
          aria-label="Hapus pencarian"
          @click="model = ''"
        >
          <X class="size-4" aria-hidden="true" />
        </button>
      </div>
      <slot />
    </div>

    <Button
      variant="ghost"
      class="h-10 gap-2 self-start rounded-lg px-3 text-muted-foreground hover:text-foreground sm:self-auto"
      @click="$emit('reset')"
    >
      <RotateCcw class="size-3.5" aria-hidden="true" />
      Reset
    </Button>
  </div>
</template>