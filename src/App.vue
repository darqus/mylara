<script setup lang="ts">
import { GConfirmHost, GLoadingHost, GNotifications, provideGConfig } from '@grid-ui/vue'
import { onMounted } from 'vue'

import { useAdminAuth } from '@/composables/useAdminAuth'
import { useAppTheme } from '@/composables/useAppTheme'
import { usePageMeta } from '@/composables/usePageMeta'
import { CUSTOM_ICONS } from '@/icons'
import { meta } from '@/utils/meta'

defineOptions({ name: 'App' })

provideGConfig({
  icons: CUSTOM_ICONS,
  labels: {
    clear: 'Очистить',
    close: 'Закрыть',
    collapse: 'Свернуть',
    empty: 'Нет данных',
    expand: 'Развернуть',
    hidePassword: 'Скрыть пароль',
    loadError: 'Не удалось загрузить',
    loading: 'Загрузка…',
    noOptions: 'Нет вариантов',
    noResults: 'Ничего не найдено',
    remove: 'Удалить',
    retry: 'Повторить',
    search: 'Поиск',
    showLess: 'Свернуть',
    showMore: 'Показать полностью',
    showPassword: 'Показать пароль',
    toggle: 'Переключить',
  },
  locale: 'ru-RU',
  themeAttribute: 'data-theme',
})

usePageMeta(meta)

// Инициализируем тему один раз на всё приложение (localStorage + системная тема).
useAppTheme()

const { initAuth } = useAdminAuth()

onMounted(() => {
  // Инициализируем слежение за состоянием аутентификации
  initAuth()
})
</script>

<template>
  <router-view />
  <GNotifications />
  <GConfirmHost />
  <GLoadingHost />
</template>
