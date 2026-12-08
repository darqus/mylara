<script setup lang="ts">
import type { TableSettings } from '@/composables/useTableSettings'

import { GIcon, GTooltip } from '@grid-ui/vue'
import { computed } from 'vue'

type Props = {
  settings: TableSettings
}

const props = defineProps<Props>()

/**
 * Проверяем, есть ли кастомные настройки
 */
const hasCustomSettings = computed(() => {
  return (
    (props.settings.sortBy ?? false) ||
    (props.settings.filter ?? false) ||
    props.settings.rowsPerPage !== 10 ||
    props.settings.page > 1
  )
})
</script>

<template>
  <GTooltip
    v-if="hasCustomSettings"
    placement="top"
  >
    <template #trigger="{ props: triggerProps }">
      <span
        v-bind="triggerProps"
        class="table-settings-indicator"
      >
        <GIcon
          name="settings"
          size="12px"
        />
        Настройки сохранены
      </span>
    </template>

    <div class="table-settings-indicator__tooltip">
      <div>Сохраненные настройки:</div>
      <ul>
        <li v-if="settings.sortBy">
          Сортировка: {{ settings.sortBy }}
          {{ settings.descending ? '(убыв.)' : '(возр.)' }}
        </li>
        <li v-if="settings.filter">Фильтр: "{{ settings.filter }}"</li>
        <li>Записей на странице: {{ settings.rowsPerPage }}</li>
        <li v-if="settings.page > 1">Текущая страница: {{ settings.page }}</li>
      </ul>
    </div>
  </GTooltip>
</template>
