<script setup lang="ts">
import { ref } from 'vue'
import { Eye, EyeOff } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

defineProps<{
  modelValue: string
  id: string
  placeholder?: string
  autocomplete?: string
  invalid?: boolean
  describedby?: string
}>()

const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const visible = ref(false)
</script>

<template>
  <div class="relative">
    <Input
      :id="id"
      :model-value="modelValue"
      :type="visible ? 'text' : 'password'"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :aria-invalid="invalid"
      :aria-describedby="describedby"
      class="h-10 pr-11"
      @update:model-value="emit('update:modelValue', String($event))"
    />
    <Button
      type="button"
      variant="ghost"
      size="icon"
      class="absolute right-1 top-1/2 size-8 -translate-y-1/2 text-muted-foreground transition-colors duration-150 hover:text-foreground"
      :aria-label="visible ? 'Sembunyikan password' : 'Tampilkan password'"
      :aria-pressed="visible"
      @click="visible = !visible"
    >
      <EyeOff v-if="visible" class="size-4" aria-hidden="true" />
      <Eye v-else class="size-4" aria-hidden="true" />
    </Button>
  </div>
</template>