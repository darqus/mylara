<script setup lang="ts">
import { GButton, GCircularProgress, GExpansionItem, GIcon, GIconButton, GImg, GTextarea } from '@grid-ui/vue'
import { computed, ref, watch } from 'vue'

import { type Base64ImageOptions, useBase64Image } from '@/composables/useBase64Image'

defineOptions({ name: 'Base64ImageUploader' })

type Props = {
  modelValue?: string | null
  disabled?: boolean
  maxSizeKB?: number
  allowedTypes?: string[]
  maxWidth?: number
  maxHeight?: number
  quality?: number
  placeholder?: string
  showPreview?: boolean
  allowCopy?: boolean
}

type Emits = {
  (e: 'update:modelValue', value: string | null): void
  (e: 'upload-start'): void
  (e: 'upload-success', base64: string): void
  (e: 'upload-error', error: string): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  disabled: false,
  maxSizeKB: 2000,
  allowedTypes: () => ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  maxWidth: 1920,
  maxHeight: 1080,
  quality: 0.8,
  placeholder: '',
  showPreview: true,
  allowCopy: true,
})

const emit = defineEmits<Emits>()

const { loading, error, fileToBase64, formatFileSize, isValidBase64Image } = useBase64Image()

const fileInput = ref<HTMLInputElement>()
const isDragOver = ref(false)
const previewUrl = ref<string | null>(null)
const fileName = ref('')
const fileSize = ref(0)
const showCopySuccess = ref(false)

// Вычисляемые свойства
const base64Value = computed({
  get: () => props.modelValue,
  set: (value: string | null) => emit('update:modelValue', value),
})

const hasImage = computed(() => Boolean(base64Value.value && isValidBase64Image(base64Value.value)))

const formattedAllowedTypes = computed(() => {
  const types = props.allowedTypes || ['image/jpeg', 'image/png', 'image/webp']

  return types
    .map((type) => type.split('/')[1]?.toUpperCase() ?? '')
    .filter(Boolean)
    .join(', ')
})

// Следим за изменениями base64 значения
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue && isValidBase64Image(newValue)) {
      previewUrl.value = newValue
      fileName.value = extractFileNameFromBase64(newValue)
      fileSize.value = Math.round((newValue.length * 3) / 4)
    } else {
      resetPreview()
    }
  },
  { immediate: true }
)

function triggerFileInput() {
  if (!props.disabled && fileInput.value) {
    fileInput.value.click()
  }
}

function handleFileSelect(event: Event) {
  const target = event.target as HTMLInputElement
  const file = target.files?.[0]

  if (file) {
    void processFile(file)
  }

  // Очищаем input для возможности загрузки того же файла снова
  if (target) {
    target.value = ''
  }
}

function handleDragEnter() {
  if (!props.disabled) {
    isDragOver.value = true
  }
}

function handleDragOver() {
  if (!props.disabled) {
    isDragOver.value = true
  }
}

function handleDragLeave() {
  isDragOver.value = false
}

function handleDrop(event: DragEvent) {
  isDragOver.value = false

  if (props.disabled) {
    return
  }

  const file = event.dataTransfer?.files[0]

  if (file?.type.startsWith('image/')) {
    void processFile(file)
  }
}

async function processFile(file: File) {
  emit('upload-start')

  const options: Base64ImageOptions = {
    maxSizeKB: props.maxSizeKB,
    allowedTypes: props.allowedTypes,
    ...(props.maxWidth && { maxWidth: props.maxWidth }),
    ...(props.maxHeight && { maxHeight: props.maxHeight }),
    quality: props.quality,
  }

  const result = await fileToBase64(file, options)

  if (result) {
    base64Value.value = result.base64
    previewUrl.value = result.base64
    fileName.value = file.name
    fileSize.value = result.compressedSize
    emit('upload-success', result.base64)
  } else {
    emit('upload-error', error.value ?? 'Ошибка загрузки изображения')
  }
}

function removeImage() {
  base64Value.value = null
  resetPreview()
}

function resetPreview() {
  previewUrl.value = null
  fileName.value = ''
  fileSize.value = 0
}

function extractFileNameFromBase64(base64: string): string {
  // Извлекаем тип изображения из base64
  const mimeMatch = base64.match(/^data:image\/([^;]+);base64,/)

  if (mimeMatch) {
    const extension = mimeMatch[1] === 'jpeg' ? 'jpg' : mimeMatch[1]

    return `image.${extension}`
  }

  return 'image.jpg'
}

async function copyToClipboard() {
  if (!base64Value.value) {
    return
  }

  try {
    await navigator.clipboard.writeText(base64Value.value)
    showCopySuccess.value = true
    setTimeout(() => {
      showCopySuccess.value = false
    }, 2000)
  } catch (err) {
    console.error('Ошибка копирования в буфер обмена:', err)
  }
}

function downloadAsFile() {
  if (!base64Value.value) {
    return
  }

  const link = document.createElement('a')

  link.href = base64Value.value
  link.download = fileName.value || 'image.jpg'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<template>
  <div class="base64-image-uploader">
    <!-- Область для перетаскивания файлов -->
    <div
      :class="{
        'base64-image-uploader__upload-area--dragover': isDragOver,
        'base64-image-uploader__upload-area--disabled': disabled,
        'base64-image-uploader__upload-area--has-image': hasImage,
      }"
      class="base64-image-uploader__upload-area"
      @click="triggerFileInput"
      @dragenter.prevent="handleDragEnter"
      @dragleave.prevent="handleDragLeave"
      @dragover.prevent="handleDragOver"
      @drop.prevent="handleDrop"
    >
      <!-- Скрытый input для выбора файлов -->
      <input
        ref="fileInput"
        :disabled="disabled"
        accept="image/*"
        class="base64-image-uploader__input"
        type="file"
        @change="handleFileSelect"
      />

      <!-- Предварительный просмотр изображения -->
      <div
        v-if="showPreview && previewUrl"
        class="base64-image-uploader__preview"
      >
        <GImg
          :alt="fileName"
          :src="previewUrl"
          class="base64-image-uploader__preview-image"
          fit="contain"
        />

        <div class="base64-image-uploader__info">
          <span>{{ fileName }}</span>
          <span class="base64-image-uploader__muted">{{ formatFileSize(fileSize) }}</span>
        </div>

        <!-- Кнопки действий -->
        <div class="base64-image-uploader__actions">
          <GButton
            v-if="allowCopy"
            :label="showCopySuccess ? 'Скопировано' : 'Копировать Base64'"
            :tone="showCopySuccess ? 'success' : 'accent'"
            size="sm"
            variant="soft"
            @click.stop="copyToClipboard"
          >
            <template #prepend>
              <GIcon :name="showCopySuccess ? 'check' : 'content-copy'" />
            </template>
          </GButton>

          <GButton
            label="Скачать"
            size="sm"
            variant="soft"
            @click.stop="downloadAsFile"
          >
            <template #prepend>
              <GIcon name="download" />
            </template>
          </GButton>

          <GButton
            v-if="!disabled"
            label="Удалить"
            size="sm"
            tone="danger"
            variant="soft"
            @click.stop="removeImage"
          >
            <template #prepend>
              <GIcon name="delete" />
            </template>
          </GButton>
        </div>
      </div>

      <!-- Placeholder для загрузки -->
      <div
        v-else
        class="base64-image-uploader__placeholder"
      >
        <GIcon
          name="image"
          size="48px"
        />
        <span class="base64-image-uploader__title">{{ placeholder || 'Загрузить изображение' }}</span>
        <span class="base64-image-uploader__muted">Перетащите файл сюда или нажмите для выбора</span>
        <span class="base64-image-uploader__muted">Поддерживаемые форматы: {{ formattedAllowedTypes }}</span>
        <span class="base64-image-uploader__muted">Максимальный размер: {{ formatFileSize(maxSizeKB * 1024) }}</span>
      </div>

      <!-- Индикатор загрузки -->
      <div
        v-if="loading"
        class="base64-image-uploader__overlay"
      >
        <GCircularProgress
          :size="50"
          indeterminate
        />
        <span>Обработка изображения...</span>
      </div>
    </div>

    <!-- Сообщения об ошибках -->
    <div
      v-if="error"
      class="base64-image-uploader__error"
    >
      <GIcon name="error" />
      {{ error }}
    </div>

    <!-- Информация о base64 строке -->
    <div
      v-if="hasImage && base64Value"
      class="base64-image-uploader__base64-info"
    >
      <GExpansionItem
        icon="code"
        label="Base64 строка"
      >
        <GTextarea
          :model-value="base64Value"
          :rows="3"
          label="Base64 данные"
          readonly
        >
          <template #append>
            <GIconButton
              v-if="allowCopy"
              :icon="showCopySuccess ? 'check' : 'content-copy'"
              label="Копировать в буфер обмена"
              variant="soft"
              @click="copyToClipboard"
            />
          </template>
        </GTextarea>
      </GExpansionItem>
    </div>
  </div>
</template>
