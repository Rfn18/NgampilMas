<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Upload, X, Image as ImageIcon } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'

const props = withDefaults(
  defineProps<{
    /** URL gambar existing (saat edit) */
    existingUrl?: string | null
    /** Max size dalam KB */
    maxSize?: number
    /** Label untuk input */
    label?: string
    /** Pesan error validasi */
    error?: string
    /** Accept types */
    accept?: string
  }>(),
  {
    maxSize: 2048,
    accept: 'image/jpeg,image/jpg,image/png,image/webp',
    label: 'Foto',
  }
)

const emit = defineEmits<{
  'update:file': [file: File | null]
  'update:hasChange': [changed: boolean]
}>()

const fileInput = ref<HTMLInputElement | null>(null)
const selectedFile = ref<File | null>(null)
const previewUrl = ref<string | null>(null)
const validationError = ref('')

const hasFile = computed(() => !!selectedFile.value || !!previewUrl.value || !!props.existingUrl)

watch(
  () => props.existingUrl,
  (url) => {
    if (url && !selectedFile.value) {
      previewUrl.value = url
    }
  },
  { immediate: true }
)

function handleFileSelect(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]

  if (!file) return

  validationError.value = ''

  // Validasi tipe
  const validTypes = props.accept.split(',').map((t) => t.trim())
  if (!validTypes.includes(file.type)) {
    validationError.value = 'Format file tidak didukung. Gunakan JPG, PNG, atau WebP.'
    return
  }

  // Validasi ukuran
  const sizeKB = file.size / 1024
  if (sizeKB > props.maxSize) {
    validationError.value = `Ukuran file maksimal ${props.maxSize / 1024}MB`
    return
  }

  selectedFile.value = file

  // Buat preview
  const reader = new FileReader()
  reader.onload = (e) => {
    previewUrl.value = e.target?.result as string
  }
  reader.readAsDataURL(file)

  emit('update:file', file)
  emit('update:hasChange', true)
}

function handleRemove() {
  selectedFile.value = null
  previewUrl.value = props.existingUrl || null
  validationError.value = ''

  if (fileInput.value) {
    fileInput.value.value = ''
  }

  emit('update:file', null)
  emit('update:hasChange', !props.existingUrl)
}

function triggerFileInput() {
  fileInput.value?.click()
}
</script>

<template>
  <div class="space-y-2">
    <label class="text-[13px] font-medium sm:text-sm">{{ label }}</label>

    <div
      v-if="hasFile"
      class="group relative overflow-hidden rounded-xl border border-border bg-muted/30"
    >
      <img
        :src="previewUrl || existingUrl || ''"
        :alt="label"
        class="aspect-video w-full object-cover"
      />

      <div
        class="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 backdrop-blur-sm transition-opacity duration-150 group-hover:opacity-100"
      >
        <Button
          type="button"
          variant="secondary"
          size="sm"
          class="h-9 gap-2 rounded-lg shadow-sm"
          @click="triggerFileInput"
        >
          <Upload class="size-4" aria-hidden="true" />
          Ganti
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          class="h-9 gap-2 rounded-lg shadow-sm"
          @click="handleRemove"
        >
          <X class="size-4" aria-hidden="true" />
          Hapus
        </Button>
      </div>
    </div>

    <Button
      v-else
      type="button"
      variant="outline"
      class="flex aspect-video h-auto w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-muted/30 text-muted-foreground hover:border-foreground/40 hover:bg-muted/50 hover:text-foreground"
      @click="triggerFileInput"
    >
      <ImageIcon class="size-8" aria-hidden="true" />
      <div class="space-y-0.5 text-center">
        <p class="text-sm font-medium">Pilih Foto</p>
        <p class="text-xs font-normal text-muted-foreground">JPG, PNG, atau WebP (max {{ maxSize / 1024 }}MB)</p>
      </div>
    </Button>

    <input
      ref="fileInput"
      type="file"
      :accept="accept"
      class="sr-only"
      @change="handleFileSelect"
    />

    <p v-if="validationError || error" class="text-[13px] text-destructive sm:text-sm">
      {{ validationError || error }}
    </p>
  </div>
</template>
