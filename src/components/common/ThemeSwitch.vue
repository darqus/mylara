<script setup lang="ts">
import { GThemeSwitch } from '@grid-ui/vue'

import { useAppTheme } from '@/composables/useAppTheme'

defineOptions({ name: 'ThemeSwitch' })

withDefaults(
  defineProps<{
    block?: boolean
    iconOnly?: boolean
    size?: 'sm' | 'md'
  }>(),
  {
    block: false,
    iconOnly: false,
    size: 'md',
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
    :block="block"
    :icon-only="iconOnly"
    :model-value="preference"
    :size="size"
    active-style="soft"
    active-tone="accent"
    aria-label="Тема оформления"
    auto-label="Системная"
    dark-label="Тёмная"
    light-label="Светлая"
    shape="rounded"
    @update:model-value="handleUpdate"
  />
</template>
