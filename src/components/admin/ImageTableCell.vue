<script setup lang="ts">
import { GButton, GDialog, GIcon, GImg } from '@grid-ui/vue'
import { ref } from 'vue'

defineOptions({ name: 'ImageTableCell' })

type Props = {
  imageUrl?: string | null
  alt?: string
  size?: number
}

const props = withDefaults(defineProps<Props>(), {
  imageUrl: null,
  alt: 'Image',
  size: 40,
})

const showDialog = ref(false)

function showFullImage() {
  if (props.imageUrl) {
    showDialog.value = true
  }
}

function downloadImage() {
  if (!props.imageUrl) {
    return
  }

  const link = document.createElement('a')

  link.href = props.imageUrl
  link.download = props.alt || 'image'
  link.target = '_blank'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
</script>

<template>
  <div class="image-table-cell">
    <GImg
      v-if="imageUrl"
      :alt="alt"
      :height="size"
      :src="imageUrl"
      :width="size"
      class="image-table-cell__thumbnail"
      fit="cover"
      loading="lazy"
      shape="rect"
      @click="showFullImage"
    >
      <template #overlay>
        <div class="image-table-cell__overlay">
          <GIcon
            name="zoom-in"
            size="20px"
          />
        </div>
      </template>

      <template #error>
        <div class="image-table-cell__error">
          <GIcon
            name="broken-image"
            size="24px"
          />
        </div>
      </template>
    </GImg>

    <div
      v-else
      class="image-table-cell__placeholder"
    >
      <GIcon
        name="image"
        size="24px"
      />
    </div>

    <!-- Диалог для полноразмерного просмотра -->
    <GDialog
      v-model="showDialog"
      size="lg"
      title="Просмотр изображения"
    >
      <GImg
        :alt="alt"
        :src="imageUrl || undefined"
        class="image-table-cell__dialog-image"
        fit="contain"
      >
        <template #error>
          <div class="image-table-cell__error-full">
            <GIcon
              name="broken-image"
              size="48px"
            />
            <div>Ошибка загрузки изображения</div>
          </div>
        </template>
      </GImg>

      <template #actions>
        <GButton
          variant="soft"
          @click="showDialog = false"
        >
          Закрыть
        </GButton>
        <GButton
          v-if="imageUrl"
          @click="downloadImage"
        >
          <template #prepend>
            <GIcon name="download" />
          </template>
          Скачать
        </GButton>
      </template>
    </GDialog>
  </div>
</template>
