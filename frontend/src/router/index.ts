import { createRouter, createWebHistory } from 'vue-router'
import { routes } from './routes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const { useAuthStore } = await import('@/stores/auth')
  const auth = useAuthStore()

  // Ambil user jika belum ada (refresh page)
  if (!auth.user && !to.meta.guestOnly) {
    try {
      await auth.fetchMe()
    } catch {
      auth.user = null
    }
  }

  // Guest only pages (login, register, dll)
  if (to.meta.guestOnly && auth.user) {
    return next({ name: 'dashboard' })
  }

  // Protected pages
  if (to.meta.requiresAuth && !auth.user) {
    // Simpan URL tujuan untuk redirect setelah login
    const redirect = to.fullPath
    return next({ name: 'auth.login', query: { redirect } })
  }

  // Role-based access
  if (to.meta.roles && auth.user) {
    const allowedRoles = to.meta.roles as string[]
    if (!allowedRoles.includes(auth.user.role)) {
      return next({ name: 'forbidden' })
    }
  }

  next()
})

export default router
