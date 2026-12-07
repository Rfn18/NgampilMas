<script setup lang="ts">
import { computed } from 'vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export interface FilterOption {
  label: string
  value: string
}

const props = withDefaults(
  defineProps<{
    options: FilterOption[]
    /** aria-label untuk trigger, mis. "Filter role" */
    label: string
    /** Teks saat belum ada nilai. Default: allLabel */
    placeholder?: string
    /** Jika diisi, ditambahkan opsi "semua" di paling atas (value = allValue) */
    allLabel?: string
    /** Nilai yang dianggap "tanpa filter" */
    allValue?: string
    triggerClass?: string
  }>(),
  { allValue: 'all' }
)

const model = defineModel<string>()

const isActive = computed(() => !!model.value && model.value !== props.allValue)
const placeholderText = computed(() => props.placeholder ?? props.allLabel ?? 'Pilih')

const itemClass =
  'cursor-pointer rounded-lg py-2.5 text-base text-muted-foreground focus:text-foreground data-[state=checked]:font-medium data-[state=checked]:text-foreground sm:py-2 sm:text-sm'
</script>

<template>
  <Select v-model="model">
    <SelectTrigger
      :aria-label="label"
      :class="[
        'h-11 w-full gap-3 rounded-lg border bg-background px-3.5 text-base shadow-none data-[size=default]:h-11 sm:h-9 sm:w-44 sm:text-sm sm:data-[size=default]:h-9',
        'transition-colors duration-150 hover:bg-muted/50 motion-reduce:transition-none',
        '[&>svg]:size-3.5 [&>svg]:opacity-50',
        isActive
          ? 'border-foreground/40 font-medium text-foreground'
          : 'border-border text-muted-foreground hover:text-foreground',
        triggerClass,
      ]"
    >
      <span class="min-w-0 flex-1 truncate text-left">
        <SelectValue :placeholder="placeholderText" />
      </span>
    </SelectTrigger>

    <SelectContent
      position="popper"
      :side-offset="6"
      class="min-w-[var(--reka-select-trigger-width)] rounded-xl border-border/60 p-1 shadow-lg shadow-black/5"
    >
      <template v-if="allLabel">
        <SelectItem :value="allValue" :class="itemClass">{{ allLabel }}</SelectItem>
        <SelectSeparator class="my-1 bg-border/60" />
      </template>

      <SelectItem v-for="opt in options" :key="opt.value" :value="opt.value" :class="itemClass">
        {{ opt.label }}
      </SelectItem>
    </SelectContent>
  </Select>
</template>