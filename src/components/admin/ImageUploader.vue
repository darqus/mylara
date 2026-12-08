<script setup lang="ts">
import type { ImageUploadOptions } from '@/services/firebase-storage.service'

import { GCircularProgress, GIcon, GIconButton, GImg } from '@grid-ui/vue'
import { computed, ref, watch } from 'vue'

import { firebaseStorageService } from '@/services/firebase-storage.service'

defineOptions({ name: 'ImageUploader' })

type Props = {
  modelValue?: string | null
  disabled?: boolean
  maxSizeKB?: number
  allowedTypes?: string[]
  path?: string
  placeholder?: string
}

type Emits = {
  (e: 'update:modelValue', value: string | null): void
  (e: 'upload-start'): void
  (e: 'upload-success', url: string): void
  (e: 'upload-error', error: string): void
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: null,
  disabled: false,
  maxSizeKB: 5000,
  allowedTypes: () => ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'],
  path: 'images',
  placeholder: '',
})

const emit = defineEmits<Emits>()

const fileInput = ref<HTMLInputElement>()
const isDragOver = ref(false)
const uploading = ref(false)
const uploadProgress = ref(0)
const errorMessage = ref('')
const previewUrl = ref<string | null>(null)
const fileName = ref('')
const fileSize = ref(0)

// Вычисляемые свойства
const imageUrl = computed({
  get: () => props.modelValue,
  set: (value: string | null) => emit('update:modelValue', value),
})

// Следим за изменениями URL изображения
watch(
  () => props.modelValue,
  (newUrl) => {
    if (newUrl && newUrl !== previewUrl.value) {
      previewUrl.value = newUrl
      fileName.value = extractFileNameFromUrl(newUrl)
      fileSize.value = 0 // Размер неизвестен для внешних URL
    } else if (!newUrl) {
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
    void uploadFile(file)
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
    void uploadFile(file)
  }
}

async function uploadFile(file: File) {
  errorMessage.value = ''
  uploading.value = true
  uploadProgress.value = 0

  // Создаем предварительный просмотр
  createPreview(file)

  emit('upload-start')

  const options: ImageUploadOptions = {
    path: props.path,
    maxSizeKB: props.maxSizeKB,
    allowedTypes: props.allowedTypes,
  }

  try {
    const result = await firebaseStorageService.uploadImageWithProgress(file, options, (progress) => {
      uploadProgress.value = progress.percentage
    })

    if (result.error) {
      errorMessage.value = result.error
      emit('upload-error', result.error)
      resetPreview()
    } else if (result.url) {
      imageUrl.value = result.url
      emit('upload-success', result.url)
    }
  } finally {
    uploading.value = false
    uploadProgress.value = 0
  }
}

function createPreview(file: File) {
  const reader = new FileReader()

  reader.addEventListener(
    'load',
    () => {
      previewUrl.value = reader.result as string
      fileName.value = file.name
      fileSize.value = file.size
    },
    { once: true }
  )

  reader.readAsDataURL(file)
}

function resetPreview() {
  previewUrl.value = null
  fileName.value = ''
  fileSize.value = 0
}

async function removeImage() {
  if (!imageUrl.value) {
    return
  }

  try {
    await firebaseStorageService.deleteImageByUrl(imageUrl.value)
  } catch (error) {
    console.warn('Error deleting image:', error)
  }

  imageUrl.value = null
  resetPreview()
  errorMessage.value = ''
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) {
    return '0 Bytes'
  }

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return `${Number.parseFloat((bytes / k ** i).toFixed(2))} ${sizes[i]}`
}

function extractFileNameFromUrl(url: string): string {
  try {
    const urlObj = new URL(url)
    const { pathname } = urlObj
    const segments = pathname.split('/')

    return segments[segments.length - 1] ?? 'image'
  } catch {
    return 'image'
  }
}
</script>

<template>
  <div class="image-uploader">
    <!-- Область для перетаскивания файлов -->
    <div
      :class="{
        'image-uploader__upload-area--dragover': isDragOver,
        'image-uploader__upload-area--disabled': disabled,
      }"
      class="image-uploader__upload-area"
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
        class="image-uploader__input"
        type="file"
        @change="handleFileSelect"
      />

      <!-- Предварительный просмотр изображения -->
      <div
        v-if="previewUrl"
        class="image-uploader__preview"
      >
        <GImg
          :alt="fileName"
          :src="previewUrl"
          class="image-uploader__preview-image"
          fit="contain"
        />
        <div class="image-uploader__info">
          <span>{{ fileName }}</span>
          <span class="image-uploader__muted">{{ formatFileSize(fileSize) }}</span>
        </div>
        <GIconButton
          v-if="!disabled"
          class="image-uploader__remove-btn"
          icon="close"
          label="Удалить изображение"
          tone="danger"
          variant="soft"
          @click.stop="removeImage"
        />
      </div>

      <!-- Placeholder для загрузки -->
      <div
        v-else
        class="image-uploader__placeholder"
      >
        <GIcon
          name="attach-file"
          size="48px"
        />
        <span class="image-uploader__title">Загрузить изображение</span>
        <span class="image-uploader__muted">Перетащите файл сюда или нажмите для выбора</span>
        <span class="image-uploader__muted">Поддерживаемые форматы: JPG, PNG, GIF, WebP</span>
        <span class="image-uploader__muted">Максимальный размер: {{ formatFileSize((maxSizeKB ?? 5000) * 1024) }}</span>
      </div>

      <!-- Индикатор загрузки -->
      <div
        v-if="uploading"
        class="image-uploader__overlay"
      >
        <GCircularProgress
          :size="50"
          :value="uploadProgress"
        />
        <span>Загрузка... {{ uploadProgress }}%</span>
      </div>
    </div>

    <!-- Сообщения об ошибках -->
    <div
      v-if="errorMessage"
      class="image-uploader__error"
    >
      <GIcon name="error" />
      {{ errorMessage }}
    </div>
  </div>
</template>
