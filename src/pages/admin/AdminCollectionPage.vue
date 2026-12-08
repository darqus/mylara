<script setup lang="ts">
import type { TableColumn } from '@/types/admin'

import {
  GAvatar,
  GButton,
  GCard,
  GCardSection,
  GCheckbox,
  GDialog,
  GIcon,
  GIconButton,
  GInput,
  GPage,
  GPagination,
  GSelect,
  GSeparator,
  GTable,
  GTd,
  GTh,
  GTooltip,
  GTr,
  notify,
} from '@grid-ui/vue'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'

import AdminFormDialog from '@/components/admin/AdminFormDialog.vue'
import Base64ImageTableCell from '@/components/admin/Base64ImageTableCell.vue'
import ImageTableCell from '@/components/admin/ImageTableCell.vue'
import TableSettingsIndicator from '@/components/admin/TableSettingsIndicator.vue'
import { useAdminCollection } from '@/composables/useAdminCollection'
import { useTableFilterSort } from '@/composables/useTableFilterSort'
import { useTableSettings } from '@/composables/useTableSettings'
import { getCollectionConfig } from '@/services/admin-config.service'

import { getCellText, getFieldType, getLayoutLabel } from './admin-cell-formatters'

defineOptions({ name: 'AdminCollectionPage' })

const route = useRoute()

const collectionName = computed(() => route.params.collection as string)
const config = computed(() => getCollectionConfig(collectionName.value))

// Настройки таблицы (persist в localStorage)
const {
  settings: tableSettings,
  paginationSettings,
  updatePagination,
  updateFilter,
  resetSettings,
} = useTableSettings(collectionName)

// CRUD-операции и состояние таблицы
const { tableState, formLoading, loadData, createItem, updateItem, deleteItems } = useAdminCollection(collectionName)

// Поиск и сортировка — чисто производные значения
const { filteredItems, visibleItems } = useTableFilterSort({
  items: () => tableState.value.items,
  filter: () => tableState.value.filter,
  sortBy: () => tableState.value.pagination.sortBy,
  descending: () => tableState.value.pagination.descending,
  searchableFields: () => config.value?.fields.map((field) => field.name) ?? [],
})

const showCreateDialog = ref(false)
const showDeleteDialog = ref(false)
const showImageDialogState = ref(false)
const selectedImageUrl = ref('')
const editingItem = ref<Record<string, unknown> | null>(null)
const itemToDelete = ref<Record<string, unknown> | null>(null)

const columns = computed<TableColumn[]>(() => config.value?.columns ?? [])

const gridColumns = computed(() => `48px repeat(${Math.max(columns.value.length, 1)}, minmax(140px, 1fr))`)

const pageCount = computed(() =>
  Math.max(1, Math.ceil(visibleItems.value.length / tableState.value.pagination.rowsPerPage))
)

const pagedItems = computed(() => {
  const { page, rowsPerPage } = tableState.value.pagination
  const start = (page - 1) * rowsPerPage

  return visibleItems.value.slice(start, start + rowsPerPage)
})

const rowsPerPageOptions = [5, 10, 25, 50, 100].map((value) => ({
  value,
  label: String(value),
}))

const rowsPerPage = computed({
  get: () => tableState.value.pagination.rowsPerPage,
  set: (value: number | string) => {
    tableState.value.pagination.rowsPerPage = Number(value)
    tableState.value.pagination.page = 1
  },
})

const searchInfo = computed(() => {
  if (!tableState.value.filter.trim()) {
    return `Всего записей: ${tableState.value.items.length}`
  }

  return `Найдено: ${filteredItems.value.length} из ${tableState.value.items.length}`
})

const deleteDialogText = computed(() => {
  if (tableState.value.selected.length > 1) {
    return `Вы действительно хотите удалить ${tableState.value.selected.length} записей?`
  }

  return 'Вы действительно хотите удалить эту запись?'
})

const isSelected = (row: Record<string, unknown>) =>
  tableState.value.selected.some((selected) => selected.id === row.id)

const allSelected = computed(() => pagedItems.value.length > 0 && pagedItems.value.every(isSelected))

const someSelected = computed(() => tableState.value.selected.length > 0 && !allSelected.value)

function toggleSelect(row: Record<string, unknown>) {
  const index = tableState.value.selected.findIndex((selected) => selected.id === row.id)

  if (index >= 0) {
    tableState.value.selected.splice(index, 1)
  } else {
    tableState.value.selected.push(row)
  }
}

function toggleSelectAll(value: boolean) {
  const ids = new Set(pagedItems.value.map((row) => row.id))

  if (value) {
    const missing = pagedItems.value.filter((row) => !isSelected(row))
    tableState.value.selected.push(...missing)
  } else {
    tableState.value.selected = tableState.value.selected.filter((row) => !ids.has(row.id))
  }
}

function cellValue(row: Record<string, unknown>, column: TableColumn): unknown {
  return typeof column.field === 'function' ? column.field(row) : row[column.field]
}

function cellText(row: Record<string, unknown>, column: TableColumn): string {
  const value = cellValue(row, column)

  if (column.format) {
    return column.format(value)
  }

  return getCellText(value)
}

function sortFor(column: string) {
  const { sortBy, descending } = tableState.value.pagination

  if (sortBy !== column) {
    return null
  }

  return descending ? 'desc' : 'asc'
}

function toggleSort(column: string) {
  const pagination = tableState.value.pagination

  if (pagination.sortBy === column) {
    pagination.descending = !pagination.descending
  } else {
    pagination.sortBy = column
    pagination.descending = false
  }

  pagination.page = 1
}

onMounted(() => {
  applySettingsToTableState()
  void loadData()
})

// Переключение коллекции: перезагружаем настройки и данные
watch(collectionName, (newCollection, oldCollection) => {
  if (newCollection === oldCollection || !newCollection) {
    return
  }

  applySettingsToTableState()

  if (config.value?.label) {
    notify({
      tone: 'info',
      message: `Переключено на: ${config.value.label}`,
      timeout: 1000,
    })
  }

  void loadData()
})

// Синхронизация фильтра с настройками
watch(
  () => tableState.value.filter,
  (newFilter) => {
    updateFilter(newFilter)

    // При изменении фильтра возвращаемся на первую страницу
    tableState.value.pagination.page = 1
  }
)

// Синхронизация пагинации с настройками
watch(
  () => tableState.value.pagination,
  (newPagination) => {
    updatePagination(newPagination)
  },
  { deep: true }
)

/**
 * Переносит сохранённые настройки таблицы в состояние страницы.
 */
function applySettingsToTableState() {
  tableState.value.pagination = {
    page: paginationSettings.value.page,
    rowsPerPage: paginationSettings.value.rowsPerPage,
    rowsNumber: 0,
    ...(paginationSettings.value.sortBy && {
      sortBy: paginationSettings.value.sortBy,
    }),
    ...(paginationSettings.value.descending !== undefined && {
      descending: paginationSettings.value.descending,
    }),
  }
  tableState.value.filter = tableSettings.value.filter
  tableState.value.selected = []

  // Закрываем все диалоги
  showCreateDialog.value = false
  showDeleteDialog.value = false
  editingItem.value = null
  itemToDelete.value = null
}

function editItem(item: Record<string, unknown>) {
  editingItem.value = { ...item }
  showCreateDialog.value = true
}

function confirmDelete(item: Record<string, unknown>) {
  itemToDelete.value = item
  tableState.value.selected = [item]
  showDeleteDialog.value = true
}

function confirmBulkDelete() {
  showDeleteDialog.value = true
}

function handleResetSettings() {
  resetSettings()

  tableState.value.pagination = {
    page: 1,
    rowsPerPage: 10,
    rowsNumber: 0,
  }
  tableState.value.filter = ''
  tableState.value.selected = []

  notify({
    tone: 'success',
    message: 'Настройки таблицы сброшены',
  })
}

async function handleSave(data: Record<string, unknown>) {
  const id = editingItem.value?.id
  const success = typeof id === 'string' && id.length > 0 ? await updateItem(id, data) : await createItem(data)

  if (success) {
    handleCancel()
  }
}

function handleCancel() {
  showCreateDialog.value = false
  editingItem.value = null
}

async function handleDelete() {
  const itemsToDelete =
    tableState.value.selected.length > 0 ? tableState.value.selected : itemToDelete.value ? [itemToDelete.value] : []

  if (itemsToDelete.length === 0) {
    return
  }

  await deleteItems(itemsToDelete)

  showDeleteDialog.value = false
  itemToDelete.value = null
}

// Функция для показа диалога с изображением
function showImageDialog(imageUrl: string) {
  selectedImageUrl.value = imageUrl
  showImageDialogState.value = true
}
</script>

<template>
  <GPage class="admin-collection-page">
    <div class="admin-collection-page__header">
      <div>
        <h1 class="admin-collection-page__title">
          {{ config?.label || collectionName }}
        </h1>
        <p class="admin-collection-page__subtitle">Управление записями в коллекции</p>
      </div>

      <GButton
        label="Создать запись"
        @click="showCreateDialog = true"
      >
        <template #prepend>
          <GIcon name="add" />
        </template>
      </GButton>
    </div>

    <!-- Фильтры и поиск -->
    <GCard class="admin-collection-page__filters">
      <GCardSection>
        <div class="admin-collection-page__filters-grid">
          <GInput
            v-model="tableState.filter"
            :debounce="300"
            label="Поиск"
            placeholder="Поиск по всем полям..."
            clearable
          >
            <template #append>
              <GIcon name="search" />
            </template>
          </GInput>

          <GIconButton
            icon="refresh"
            label="Обновить"
            variant="soft"
            @click="loadData"
          />

          <GTooltip text="Сбросить настройки таблицы">
            <template #trigger="{ props: triggerProps }">
              <GIconButton
                v-bind="triggerProps"
                icon="settings"
                label="Сбросить настройки таблицы"
                variant="soft"
                @click="handleResetSettings"
              />
            </template>
          </GTooltip>

          <GButton
            v-if="tableState.selected.length > 0"
            :label="`Удалить (${tableState.selected.length})`"
            tone="danger"
            variant="soft"
            @click="confirmBulkDelete"
          >
            <template #prepend>
              <GIcon name="delete" />
            </template>
          </GButton>

          <div class="admin-collection-page__search-info">
            {{ searchInfo }}
            <TableSettingsIndicator :settings="tableSettings" />
          </div>
        </div>
      </GCardSection>
    </GCard>

    <!-- Таблица данных -->
    <GTable
      :columns="gridColumns"
      :loading="tableState.loading"
      class="admin-collection-page__table"
      bordered
      scroll
    >
      <GTr class="admin-collection-page__head-row">
        <GTh>
          <GCheckbox
            :indeterminate="someSelected"
            :model-value="allSelected"
            aria-label="Выбрать все"
            @update:model-value="toggleSelectAll"
          />
        </GTh>

        <GTh
          v-for="column in columns"
          :key="column.name"
          :sort="sortFor(column.name)"
          :sortable="column.sortable !== false"
          @sort="toggleSort(column.name)"
        >
          {{ column.label }}
        </GTh>
      </GTr>

      <GTr
        v-for="row in pagedItems"
        :key="String(row.id)"
        :selected="isSelected(row)"
      >
        <GTd>
          <GCheckbox
            :aria-label="`Выбрать запись ${String(row.id)}`"
            :model-value="isSelected(row)"
            @update:model-value="toggleSelect(row)"
          />
        </GTd>

        <GTd
          v-for="column in columns"
          :key="column.name"
          :align="column.align === 'right' ? 'end' : column.align === 'center' ? 'center' : 'start'"
        >
          <!-- Действия -->
          <div
            v-if="column.name === 'actions'"
            class="admin-collection-page__actions"
          >
            <GIconButton
              icon="edit"
              label="Редактировать"
              variant="soft"
              @click="editItem(row)"
            />
            <GIconButton
              icon="delete"
              label="Удалить"
              tone="danger"
              variant="soft"
              @click="confirmDelete(row)"
            />
          </div>

          <!-- Изображение -->
          <template v-else-if="column.name === 'img'">
            <Base64ImageTableCell
              v-if="getFieldType(config, 'img') === 'base64-image'"
              :alt="`${String(row.label || 'Продукт')} - изображение`"
              :base64-src="String(cellValue(row, column) ?? '')"
              :clickable="true"
              :size="70"
              show-as="thumbnail"
              @click="showImageDialog(String(cellValue(row, column) ?? ''))"
            />
            <ImageTableCell
              v-else
              :alt="`${String(row.label || 'Продукт')} - изображение`"
              :image-url="String(cellValue(row, column) ?? '')"
            />
          </template>

          <!-- Ссылка -->
          <div
            v-else-if="column.name === 'link'"
            class="admin-collection-page__link"
          >
            <GTooltip
              v-if="cellValue(row, column)"
              :text="String(cellValue(row, column))"
            >
              <template #trigger="{ props: triggerProps }">
                <GIcon
                  v-bind="triggerProps"
                  name="link"
                  size="20px"
                />
              </template>
            </GTooltip>
            <GIcon
              v-else
              name="link-off"
              size="20px"
            />
          </div>

          <!-- Расположение текста -->
          <template v-else-if="column.name === 'layout'">
            {{ getLayoutLabel(config, cellValue(row, column)) }}
          </template>

          <!-- Изображения Base64 -->
          <Base64ImageTableCell
            v-else-if="column.name === 'image' || column.name === 'thumbnail'"
            :alt="`Изображение ${String(row.id)}`"
            :base64="String(cellValue(row, column) ?? '')"
            :clickable="true"
            :size="column.name === 'thumbnail' ? 40 : 60"
            @click="showImageDialog(String(cellValue(row, column) ?? ''))"
          />

          <!-- Текстовое значение -->
          <div
            v-else
            :title="cellText(row, column)"
            class="admin-collection-page__cell"
          >
            {{ cellText(row, column) }}
          </div>
        </GTd>
      </GTr>

      <template #empty>
        <div class="admin-collection-page__empty">
          <GIcon
            name="inbox"
            size="2em"
          />
          <span>Нет данных для отображения</span>
        </div>
      </template>
    </GTable>

    <!-- Пагинация -->
    <div class="admin-collection-page__pagination">
      <div class="admin-collection-page__pagination-info">
        Страница {{ tableState.pagination.page }} из {{ pageCount }}
      </div>

      <GPagination
        v-model="tableState.pagination.page"
        :pages="pageCount"
        aria-label="Пагинация таблицы"
      />

      <GSelect
        v-model="rowsPerPage"
        :options="rowsPerPageOptions"
        aria-label="Записей на странице"
        class="admin-collection-page__page-size"
      />
    </div>

    <!-- Диалог создания/редактирования -->
    <AdminFormDialog
      v-model="showCreateDialog"
      :config="config"
      :item="editingItem"
      :loading="formLoading"
      @cancel="handleCancel"
      @save="handleSave"
    />

    <!-- Диалог подтверждения удаления -->
    <GDialog
      v-model="showDeleteDialog"
      size="sm"
      title="Удаление"
    >
      <div class="admin-collection-page__confirm">
        <GAvatar
          class="admin-collection-page__confirm-avatar"
          fallback-icon="warning"
        />
        <span>{{ deleteDialogText }}</span>
      </div>

      <template #actions>
        <GButton
          label="Отмена"
          variant="soft"
          @click="showDeleteDialog = false"
        />
        <GButton
          label="Удалить"
          tone="danger"
          @click="handleDelete"
        />
      </template>
    </GDialog>

    <!-- Диалог просмотра изображения -->
    <GDialog
      v-model="showImageDialogState"
      presentation="fullscreen"
      title="Просмотр изображения"
      show-close
    >
      <img
        :src="selectedImageUrl"
        alt="Просмотр изображения"
        class="admin-collection-page__preview"
      />
    </GDialog>

    <GSeparator class="admin-collection-page__end" />
  </GPage>
</template>
