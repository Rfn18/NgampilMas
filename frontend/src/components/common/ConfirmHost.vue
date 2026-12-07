<script setup lang="ts">
import { TriangleAlert, CircleHelp } from 'lucide-vue-next'
import { useConfirm } from '@/composables/useConfirm'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

import { Button } from '@/components/ui/button'

const { state, handleConfirm, handleCancel } = useConfirm()
</script>

<template>
  <AlertDialog :open="state?.isOpen ?? false" @update:open="(open) => !open && handleCancel()">
    <AlertDialogContent v-if="state" class="gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-md">
      <AlertDialogHeader
        class="flex-row items-start gap-4 space-y-0 px-6 pb-5 pt-6 text-left sm:text-left"
      >
        <div
          class="flex size-10 shrink-0 items-center justify-center rounded-full border"
          :class="
            state.options.destructive
              ? 'border-destructive/20 bg-destructive/10 text-destructive'
              : 'border-border bg-muted/60 text-muted-foreground'
          "
          aria-hidden="true"
        >
          <TriangleAlert v-if="state.options.destructive" class="size-5" />
          <CircleHelp v-else class="size-5" />
        </div>

        <div class="min-w-0 flex-1 space-y-1.5">
          <AlertDialogTitle class="text-lg font-semibold leading-snug tracking-tight">
            {{ state.options.title }}
          </AlertDialogTitle>
          <AlertDialogDescription
            v-if="state.options.description"
            class="text-sm leading-relaxed text-muted-foreground text-pretty"
          >
            {{ state.options.description }}
          </AlertDialogDescription>
        </div>
      </AlertDialogHeader>

      <AlertDialogFooter
        class="mx-0 mb-0 flex-col-reverse gap-2 border-t border-border bg-muted/40 px-6 py-4 sm:flex-row sm:justify-end"
      >
        <AlertDialogCancel class="mt-0 h-11 w-full rounded-lg sm:h-10 sm:w-auto">
          {{ state.options.cancelText }}
        </AlertDialogCancel>
        <Button
          type="button"
          :variant="state.options.destructive ? 'destructive' : 'default'"
          class="h-11 w-full rounded-lg font-medium sm:h-10 sm:w-auto sm:min-w-24"
          @click="handleConfirm"
        >
          {{ state.options.confirmText }}
        </Button>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
