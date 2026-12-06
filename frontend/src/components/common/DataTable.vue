<script setup lang="ts" generic="T">
import { computed } from 'vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import EmptyState from './EmptyState.vue'
import type { PaginationMeta } from '@/types'

export interface DataTableColumn {
  key: string
  label: string
  class?: string
}

const props = defineProps<{
  columns: DataTableColumn[]
  rows: T[]
  loading: boolean
  meta?: PaginationMeta
}>()

defineEmits<{
  'update:page': [page: number]
}>()

const hasData = computed(() => props.rows.length > 0)

const displayText = computed(() => {
  if (!props.meta) return null
  const { from, to, total } = props.meta
  if (from === null || to === null) return null
  return `Menampilkan ${from}-${to} dari ${total}`
})
</script>

<template>
  <div class="space-y-4">
    <div class="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead v-for="col in columns" :key="col.key" :class="col.class">
              {{ col.label }}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="loading">
            <TableRow v-for="i in 5" :key="i">
              <TableCell v-for="col in columns" :key="col.key">
                <Skeleton class="h-4 w-full" />
              </TableCell>
            </TableRow>
          </template>
          <template v-else-if="hasData">
            <TableRow v-for="(row, idx) in rows" :key="idx">
              <TableCell v-for="col in columns" :key="col.key" :class="col.class">
                <slot :name="`cell-${col.key}`" :row="row">
                  {{ (row as Record<string, unknown>)[col.key] }}
                </slot>
              </TableCell>
            </TableRow>
          </template>
          <template v-else>
            <TableRow>
              <TableCell :colspan="columns.length" class="h-32">
                <slot name="empty">
                  <EmptyState title="Tidak ada data" />
                </slot>
              </TableCell>
            </TableRow>
          </template>
        </TableBody>
      </Table>
    </div>

    <div v-if="displayText" class="text-sm text-muted-foreground">
      {{ displayText }}
    </div>
  </div>
</template>
