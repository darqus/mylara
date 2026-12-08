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
</script>

<template>
  <GThemeSwitch
    :auto-label="'Системная'"
    :dark-label="'Тёмная'"
    :light-label="'Светлая'"
    :model-value="preference"
    :size="size"
    aria-label="Тема оформления"
    @update:model-value="set"
  />
</template>
