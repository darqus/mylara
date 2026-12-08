<script setup lang="ts">
import { GBanner, GButton, GCard, GIcon, GInnerLoading, GSpinner } from '@grid-ui/vue'
import { onMounted, ref } from 'vue'

type DataResponse = Record<string, unknown>

type DataLoaderProps = {
  error?: boolean
  isEmpty?: boolean
  loading?: boolean
  emptyText?: string
  errorText?: string
  loadingText?: string
  fetchData?: (() => Promise<DataResponse>) | undefined
  dataKey?: string
}

const props = withDefaults(defineProps<DataLoaderProps>(), {
  error: false,
  isEmpty: false,
  loading: false,
  emptyText: 'Нет доступных данных',
  errorText: 'Произошла ошибка при загрузке данных',
  loadingText: '',
  fetchData: () => Promise.resolve({}),
  dataKey: '',
})

const emit = defineEmits(['retry', 'data-loaded'])

const internalLoading = ref(false)
const internalError = ref('')
const internalData = ref<unknown>(null)

const loadData = async (): Promise<void> => {
  internalLoading.value = true
  internalError.value = ''

  try {
    const response = await props.fetchData()

    internalData.value =
      props.dataKey !== '' && typeof response === 'object' && response !== null
        ? (response as Record<string, unknown>)[props.dataKey]
        : response
    emit('data-loaded', internalData.value)
  } catch (error) {
    internalError.value = error instanceof Error ? error.message : 'Произошла ошибка при загрузке данных'
  } finally {
    internalLoading.value = false
  }
}

const refresh = () => {
  void loadData()
  emit('retry')
}

onMounted(() => {
  void loadData()
})
</script>

<template>
  <!-- Отображение загрузки -->
  <GInnerLoading :loading="loading || internalLoading">
    <template #loading>
      <slot name="loading">
        <GSpinner />
        <div v-if="loadingText">
          {{ loadingText }}
        </div>
      </slot>
    </template>
  </GInnerLoading>

  <!-- Отображение ошибки -->
  <div
    v-if="!(loading || internalLoading) && (error || internalError)"
    class="data-loader__error"
  >
    <slot name="error">
      <GBanner
        icon="error"
        tone="danger"
      >
        {{ internalError || errorText }}
        <template #actions>
          <GButton
            tone="neutral"
            variant="soft"
            @click="refresh"
          >
            Попробовать снова
          </GButton>
        </template>
      </GBanner>
    </slot>
  </div>

  <!-- Отображение контента или пустого состояния -->
  <template v-if="!(loading || internalLoading) && !(error || internalError)">
    <!-- Отображение данных -->
    <template v-if="!isEmpty && (internalData || $slots.content)">
      <slot
        :data="internalData"
        name="content"
      >
        <!-- Если есть внутренние данные и нет слота, показываем данные -->
        <div v-if="internalData">
          {{ internalData }}
        </div>
      </slot>
    </template>

    <!-- Отображение пустого состояния -->
    <template v-else>
      <slot name="empty">
        <GCard
          class="data-loader__empty"
          padding="md"
        >
          <GIcon
            name="info"
            size="4em"
          />
          <div class="data-loader__empty-text">
            {{ emptyText }}
          </div>
          <GButton
            variant="soft"
            @click="refresh"
          >
            Обновить
          </GButton>
        </GCard>
      </slot>
    </template>
  </template>
</template>
