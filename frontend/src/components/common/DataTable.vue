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
  return `Menampilkan ${from}–${to} dari ${total}`
})

// Lebar skeleton bervariasi agar loading terasa seperti konten asli, bukan blok seragam.
const skeletonWidths = ['w-2/3', 'w-full', 'w-1/2', 'w-3/4']
function skeletonClass(col: DataTableColumn, index: number) {
  const align = col.class?.includes('text-right') ? 'ml-auto' : ''
  const width = col.key === 'actions' ? 'w-16' : skeletonWidths[index % skeletonWidths.length]
  return `h-4 ${width} ${align}`
}
</script>

<template>
  <!--
    Tabel ini sengaja tanpa border luar: pembungkus halaman (kartu) yang
    menyediakan border dan sudut membulat, agar tidak ada border ganda.
  -->
  <div :aria-busy="loading">
    <Table>
      <TableHeader>
        <TableRow class="border-b border-border bg-muted/40 hover:bg-muted/40">
          <TableHead
            v-for="col in columns"
            :key="col.key"
            class="h-11 px-4 text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground first:pl-5 last:pr-5"
            :class="col.class"
          >
            {{ col.label }}
          </TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        <template v-if="loading">
          <TableRow v-for="i in 5" :key="i" class="border-border/70 hover:bg-transparent">
            <TableCell
              v-for="(col, ci) in columns"
              :key="col.key"
              class="px-4 py-4 first:pl-5 last:pr-5"
              :class="col.class"
            >
              <Skeleton :class="skeletonClass(col, ci + i)" />
            </TableCell>
          </TableRow>
        </template>

        <template v-else-if="hasData">
          <TableRow
            v-for="(row, idx) in rows"
            :key="idx"
            class="border-border/70 transition-colors duration-150 hover:bg-muted/40 motion-reduce:transition-none"
          >
            <TableCell
              v-for="col in columns"
              :key="col.key"
              class="px-4 py-3.5 first:pl-5 last:pr-5"
              :class="col.class"
            >
              <slot :name="`cell-${col.key}`" :row="row">
                {{ (row as Record<string, unknown>)[col.key] }}
              </slot>
            </TableCell>
          </TableRow>
        </template>

        <template v-else>
          <TableRow class="hover:bg-transparent">
            <TableCell :colspan="columns.length" class="h-32 p-0">
              <slot name="empty">
                <div class="py-10">
                  <EmptyState title="Tidak ada data" />
                </div>
              </slot>
            </TableCell>
          </TableRow>
        </template>
      </TableBody>
    </Table>

    <div
      v-if="displayText"
      class="border-t border-border px-5 py-3 text-xs tabular-nums text-muted-foreground"
      role="status"
    >
      {{ displayText }}
    </div>
  </div>
</template>