<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { Menu, Moon, Sun } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import AppSidebar from '@/components/layout/Sidebar.vue'
import { menuForRole } from '@/config/menu'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import type { Role } from '@/types'

// [SESUAIKAN] nama aplikasi
const APP_NAME = 'NgampilMas'

const auth = useAuthStore()
const { user } = storeToRefs(auth)

// Menu disaring sesuai role user yang sedang login
const menuGroups = computed(() => menuForRole(user.value?.role as Role | undefined))

const route = useRoute()
const router = useRouter()

async function onLogout() {
  await auth.logout()
  router.push({ name: 'auth.login' })
}

// Judul halaman diambil dari `meta: { title: '...' }` di router
const pageTitle = computed(() => (route.meta.title as string | undefined) ?? '')

/* ---------- Drawer mobile ---------- */
const mobileOpen = ref(false)
const drawerRef = ref<HTMLElement | null>(null)
const menuButtonRef = ref<InstanceType<typeof Button> | null>(null)

async function openMobile() {
  mobileOpen.value = true
  await nextTick()
  drawerRef.value?.querySelector<HTMLElement>('button, a')?.focus()
}

function closeMobile() {
  if (!mobileOpen.value) return
  mobileOpen.value = false
  nextTick(() => (menuButtonRef.value?.$el as HTMLElement | undefined)?.focus())
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeMobile()
}

watch(
  () => route.fullPath,
  () => (mobileOpen.value = false)
)
watch(mobileOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

/* ---------- Tema ---------- */
const isDark = ref(false)

function setTheme(dark: boolean, persist = true) {
  isDark.value = dark
  document.documentElement.classList.toggle('dark', dark)
  if (!persist) return
  try {
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  } catch {
    /* storage tidak tersedia */
  }
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  let stored: string | null = null
  try {
    stored = localStorage.getItem('theme')
  } catch {
    /* abaikan */
  }
  setTheme(
    stored ? stored === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches,
    false
  )
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  document.body.style.overflow = ''
})
</script>

<template>
  <div class="min-h-dvh bg-background text-foreground">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
    >
      Lewati ke konten
    </a>

    <!-- Sidebar desktop -->
    <aside class="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-border lg:block">
      <AppSidebar
        v-if="user"
        :app-name="APP_NAME"
        :groups="menuGroups"
        :user="user"
        @logout="onLogout"
      />  
    </aside>

    <!-- Kolom utama -->
    <div class="lg:pl-64" :inert="mobileOpen || undefined">
      <header
        class="sticky top-0 z-20 border-b border-border bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60"
      >
        <div class="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6 lg:px-8">
          <Button
            ref="menuButtonRef"
            variant="ghost"
            size="icon"
            class="-ml-2 size-10 text-muted-foreground lg:hidden"
            aria-label="Buka menu"
            aria-controls="mobile-sidebar"
            :aria-expanded="mobileOpen"
            @click="openMobile"
          >
            <Menu class="size-5" aria-hidden="true" />
          </Button>

          <nav aria-label="Breadcrumb" class="min-w-0 flex-1">
            <ol class="flex items-center gap-2 text-sm">
              <li class="hidden text-muted-foreground sm:block">{{ APP_NAME }}</li>
              <li
                v-if="pageTitle"
                class="hidden text-muted-foreground/50 sm:block"
                aria-hidden="true"
              >
                /
              </li>
              <li v-if="pageTitle" class="truncate font-medium text-foreground" aria-current="page">
                {{ pageTitle }}
              </li>
            </ol>
          </nav>

          <Button
            variant="ghost"
            size="icon"
            class="size-10 text-muted-foreground transition-colors duration-150 hover:text-foreground sm:size-9"
            :aria-label="isDark ? 'Beralih ke tema terang' : 'Beralih ke tema gelap'"
            @click="setTheme(!isDark)"
          >
            <Sun v-if="isDark" class="size-4" aria-hidden="true" />
            <Moon v-else class="size-4" aria-hidden="true" />
          </Button>
        </div>
      </header>

      <main
        id="main-content"
        tabindex="-1"
        class="mx-auto w-full max-w-6xl px-4 py-6 outline-none sm:px-6 sm:py-8 lg:px-8 lg:py-10"
      >
        <RouterView />
      </main>
    </div>

    <!-- Drawer mobile -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-200 motion-reduce:transition-none"
        leave-active-class="transition-opacity duration-150 motion-reduce:transition-none"
        enter-from-class="opacity-0"
        leave-to-class="opacity-0"
      >
        <div
          v-if="mobileOpen"
          class="fixed inset-0 z-40 bg-foreground/30 backdrop-blur-sm lg:hidden"
          aria-hidden="true"
          @click="closeMobile"
        />
      </Transition>

      <Transition
        enter-active-class="transition-transform duration-200 ease-out motion-reduce:transition-none"
        leave-active-class="transition-transform duration-150 ease-in motion-reduce:transition-none"
        enter-from-class="-translate-x-full"
        leave-to-class="-translate-x-full"
      >
        <aside
          v-if="mobileOpen"
          id="mobile-sidebar"
          ref="drawerRef"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          class="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-border shadow-xl lg:hidden"
        >
          <AppSidebar
            v-if="user"
            :app-name="APP_NAME"
            :groups="menuGroups"
            :user="user"
            show-close
            @close="closeMobile"
            @logout="onLogout"
          />
        </aside>
      </Transition>
    </Teleport>
  </div>
</template>
