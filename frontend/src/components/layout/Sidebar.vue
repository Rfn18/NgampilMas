<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { Boxes, LogOut, X } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import type { MenuGroup } from '@/config/menu'
import { ROLE_LABELS } from '@/constants/roles'
import type { Role } from '@/types'

const props = defineProps<{
  appName: string
  groups: MenuGroup[]
  user: { nama: string; role?: string }
  showClose?: boolean
}>()

const emit = defineEmits<{
  logout: []
  close: []
}>()

const route = useRoute()

function isActive(to: string) {
  return to === '/' ? route.path === '/' : route.path === to || route.path.startsWith(`${to}/`)
}

const initials = computed(() =>
  props.user.nama
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
)

const roleLabel = computed(() => {
  const role = props.user.role as Role | undefined
  return role ? (ROLE_LABELS[role] ?? role) : ''
})
</script>

<template>
  <div class="flex h-full flex-col bg-background">
    <!-- Brand -->
    <div class="flex h-16 shrink-0 items-center justify-between px-5">
      <RouterLink
        to="/dashboard"
        class="flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <span class="grid size-8 place-items-center rounded-lg bg-foreground text-background">
          <Boxes class="size-4" aria-hidden="true" />
        </span>
        <span class="text-sm font-semibold tracking-tight text-foreground">{{ appName }}</span>
      </RouterLink>

      <Button
        v-if="showClose"
        variant="ghost"
        size="icon"
        class="-mr-2 size-10 text-muted-foreground"
        aria-label="Tutup menu"
        @click="emit('close')"
      >
        <X class="size-5" aria-hidden="true" />
      </Button>
    </div>

    <!-- Navigasi berkelompok -->
    <nav aria-label="Navigasi utama" class="scrollbar-modern flex-1 overflow-y-auto px-3 py-4">
      <div v-for="group in groups" :key="group.label" class="mb-5 last:mb-0">
        <p
          class="mb-2 px-3 text-xs font-medium uppercase tracking-wider text-muted-foreground/70"
        >
          {{ group.label }}
        </p>
        <ul class="space-y-1">
          <li v-for="item in group.items" :key="item.to">
            <RouterLink
              :to="item.to"
              :aria-current="isActive(item.to) ? 'page' : undefined"
              class="relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium outline-none transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              :class="
                isActive(item.to)
                  ? 'bg-muted text-foreground'
                  : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
              "
            >
              <span
                v-if="isActive(item.to)"
                class="absolute inset-y-2.5 left-0 w-0.5 rounded-full bg-foreground"
                aria-hidden="true"
              />
              <component :is="item.icon" class="size-4 shrink-0" aria-hidden="true" />
              <span class="truncate">{{ item.label }}</span>
            </RouterLink>
          </li>
        </ul>
      </div>
    </nav>

    <!-- Profil -->
    <div class="shrink-0 border-t border-border p-3">
      <div class="flex items-center gap-3 rounded-lg px-2 py-2">
        <span
          class="grid size-9 shrink-0 place-items-center rounded-full bg-muted text-xs font-medium text-foreground"
          aria-hidden="true"
        >
          {{ initials }}
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium text-foreground">{{ user.nama }}</p>
          <p v-if="roleLabel" class="truncate text-xs text-muted-foreground">{{ roleLabel }}</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          class="size-10 shrink-0 text-muted-foreground transition-colors duration-150 hover:text-destructive sm:size-9"
          aria-label="Keluar"
          title="Keluar"
          @click="emit('logout')"
        >
          <LogOut class="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  </div>
</template>
