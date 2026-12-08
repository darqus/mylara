<script setup lang="ts">
import { GButton, GIcon, GItem } from '@grid-ui/vue'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { ROUTE_PATH } from '@/types/route-paths'

defineOptions({ name: 'AdminMenuItem' })

type Props = {
  title: string
  icon: string
  link: string
}

const props = defineProps<Props>()
const route = useRoute()
const router = useRouter()

// Проверяем, является ли текущий пункт меню активным
const isActive = computed(() => {
  // Для главной страницы лендинга
  if (props.link === String(ROUTE_PATH.ROOT) && route.path === String(ROUTE_PATH.ROOT)) {
    return true
  }

  // Для главной страницы админки
  if (props.link === String(ROUTE_PATH.ADMIN) && route.path === String(ROUTE_PATH.ADMIN)) {
    return true
  }

  // Для админских коллекций - точное совпадение
  if (props.link.includes(ROUTE_PATH.ADMIN_COLLECTION_PREFIX)) {
    return route.path === props.link
  }

  // Для других ссылок (исключаем корневые пути чтобы избежать ложных срабатываний)
  if (props.link !== String(ROUTE_PATH.ROOT) && props.link !== String(ROUTE_PATH.ADMIN)) {
    return route.path.startsWith(props.link)
  }

  return false
})

function go() {
  void router.push(props.link)
}
</script>

<template>
  <GItem class="admin-menu-item">
    <GButton
      :tone="isActive ? 'accent' : 'neutral'"
      :variant="isActive ? 'solid' : 'soft'"
      align="left"
      block
      @click="go"
    >
      <template #prepend>
        <GIcon :name="icon" />
      </template>
      {{ title }}
    </GButton>
  </GItem>
</template>
