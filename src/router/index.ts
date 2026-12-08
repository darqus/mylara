import {
  createMemoryHistory,
  createRouter,
  createWebHashHistory,
  createWebHistory,
} from 'vue-router'

import { addJsonLd, buildPageJsonLd, updateCanonicalUrl } from '@/utils/seo-dom'

import { adminAuthGuard } from './guards/auth'
import routes from './routes'

const createHistory = import.meta.env.SSR
  ? createMemoryHistory
  : import.meta.env.VITE_ROUTER_MODE === 'history' || import.meta.env.DEV
    ? createWebHistory
    : createWebHashHistory

const router = createRouter({
  scrollBehavior: (_to, _from, savedPosition) =>
    savedPosition ?? { left: 0, top: 0 },
  routes,
  history: createHistory(import.meta.env.BASE_URL || '/'),
})

// Добавляем navigation guard для защиты админских маршрутов
router.beforeEach(adminAuthGuard)

// Обновляем канонический URL и структурированные данные при смене маршрута.
// Router.resolve() возвращает href с учётом history base (/mylara/).
router.afterEach((to) => {
  const href = router.resolve(to.fullPath).href

  updateCanonicalUrl(new URL(href, window.location.origin).href)
  addJsonLd(buildPageJsonLd(window.location.href, document.title))
})

export default router
