<script setup lang="ts">
import { GThemeSwitch } from '@grid-ui/vue'

import { useAppTheme } from '@/composables/useAppTheme'

defineOptions({ name: 'ThemeSwitch' })

withDefaults(
  defineProps<{
    size?: 'sm' | 'md'
  }>(),
  {
    size: 'sm',
  }
)

const { preference, set } = useAppTheme()

function handleUpdate(value: unknown) {
  if (value === 'light' || value === 'dark' || value === 'auto') {
    set(value)
  }
}
</script>

<template>
  <GThemeSwitch
    :model-value="preference"
    :size="size"
    active-style="solid"
    aria-label="Тема оформления"
    auto-label="Системная"
    dark-label="Тёмная"
    light-label="Светлая"
    @update:model-value="handleUpdate"
  />
</template>
