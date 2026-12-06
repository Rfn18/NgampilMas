<script setup lang="ts">
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

const model = defineModel<string>('q', { default: '' })

defineEmits<{
  reset: []
}>()
</script>

<template>
  <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex flex-1 gap-2">
      <Input
        v-model="model"
        placeholder="Cari..."
        class="max-w-sm"
      />
      <slot />
    </div>
    <Button variant="outline" @click="$emit('reset')">
      Reset
    </Button>
  </div>
</template>
