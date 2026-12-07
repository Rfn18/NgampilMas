<script setup lang="ts">
import { Search, X, RotateCcw } from 'lucide-vue-next'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

withDefaults(
  defineProps<{
    placeholder?: string
    /** Sembunyikan/disable reset saat tidak ada filter aktif (opsional) */
    canReset?: boolean
  }>(),
  { placeholder: 'Cari…', canReset: true },
)

const model = defineModel<string>('q', { default: '' })

defineEmits<{
  reset: []
}>()
</script>

<template>
  <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
      <!-- Pencarian -->
      <div class="relative w-full sm:max-w-xs">
        <Search
          class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          v-model="model"
          type="search"
          :placeholder="placeholder"
          :aria-label="placeholder"
          autocomplete="off"
          class="h-11 bg-card pl-9 pr-10 text-base sm:h-10 sm:text-sm [&::-webkit-search-cancel-button]:appearance-none"
        />
        <Button
          v-if="model"
          type="button"
          variant="ghost"
          size="icon"
          class="absolute right-1 top-1/2 size-9 -translate-y-1/2 text-muted-foreground hover:text-foreground sm:right-1.5 sm:size-7"
          aria-label="Hapus pencarian"
          @click="model = ''"
        >
          <X class="size-4" aria-hidden="true" />
        </Button>
      </div>

      <!-- Filter (isi dengan <FilterSelect />) -->
      <div
        v-if="$slots.default"
        class="grid grid-cols-2 gap-3 sm:flex sm:items-center [&>:last-child:nth-child(odd)]:col-span-2"
      >
        <slot />
      </div>
    </div>

    <Button
      v-if="canReset"
      type="button"
      variant="ghost"
      class="h-11 gap-2 self-start px-3 text-sm text-muted-foreground transition-colors duration-150 hover:text-foreground sm:h-10 sm:self-auto"
      @click="$emit('reset')"
    >
      <RotateCcw class="size-3.5" aria-hidden="true" />
      Reset
    </Button>
  </div>
</template>