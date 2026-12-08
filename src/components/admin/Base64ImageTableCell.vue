<script setup lang="ts">
import { GIcon, GImg } from '@grid-ui/vue'
import { computed } from 'vue'

import { useBase64Image } from '@/composables/useBase64Image'

defineOptions({ name: 'Base64ImageTableCell' })

type Props = {
  base64Src?: string | null
  base64?: string | null // Для обратной совместимости
  alt?: string
  size?: number
  clickable?: boolean
  showAs?: 'thumbnail' | 'image' | 'icon'
  rounded?: boolean
}

type Emits = (e: 'click') => void

const props = withDefaults(defineProps<Props>(), {
  base64Src: null,
  base64: null,
  alt: 'Изображение',
  size: 60,
  clickable: true,
  showAs: 'thumbnail',
  rounded: false,
})

const emit = defineEmits<Emits>()

const { isValidBase64Image } = useBase64Image()

// Используем base64Src с fallback на base64 для совместимости
const imageSource = computed(() => props.base64Src ?? props.base64)

const hasValidImage = computed(() => Boolean(imageSource.value && isValidBase64Image(imageSource.value)))

const imageSize = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
  minWidth: `${props.size}px`,
  minHeight: `${props.size}px`,
}))

function handleClick() {
  if (props.clickable && hasValidImage.value) {
    emit('click')
  }
}
</script>

<template>
  <div class="base64-image-table-cell">
    <GImg
      v-if="hasValidImage"
      :alt="alt"
      :class="{
        'base64-image-table-cell__image--clickable': clickable,
        'base64-image-table-cell__image--rounded': rounded,
      }"
      :src="imageSource || undefined"
      :style="imageSize"
      class="base64-image-table-cell__image"
      fit="cover"
      loading="lazy"
      @click="handleClick"
    >
      <template
        v-if="clickable"
        #overlay
      >
        <div class="base64-image-table-cell__overlay">
          <GIcon
            name="zoom-in"
            size="20px"
          />
        </div>
      </template>

      <template #error>
        <div
          :style="imageSize"
          class="base64-image-table-cell__error"
        >
          <GIcon
            name="broken-image"
            size="24px"
          />
        </div>
      </template>
    </GImg>

    <div
      v-else
      :class="{
        'base64-image-table-cell__placeholder--rounded': rounded,
      }"
      :style="imageSize"
      class="base64-image-table-cell__placeholder"
    >
      <GIcon
        :name="showAs === 'icon' ? 'link' : 'image'"
        size="24px"
      />
    </div>
  </div>
</template>
