import type { Role } from './index'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    guestOnly?: boolean
    requiresAuth?: boolean
    roles?: Role[]
  }
}

export {}
