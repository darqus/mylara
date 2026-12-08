<script setup lang="ts">
import type { CarouselItem } from '@/services/carousel.service'

import {
  GButton,
  GCard,
  GCardSection,
  GCarousel,
  GCarouselSlide,
  GDialog,
  GIcon,
  GImg,
  GLink,
  GSeparator,
  sanitizeHtml,
  useViewport,
} from '@grid-ui/vue'
import { computed, ref } from 'vue'

import DataLoader from '@/components/common/data-loader/DataLoader.vue'
import { getCarouselItems } from '@/services/carousel.service'

const { width } = useViewport()

// Карточка занимает примерно 300px; число колонок следует за шириной окна.
const slidesPerView = computed(() => {
  if (width.value < 600) {
    return 1
  }

  if (width.value < 1024) {
    return 2
  }

  if (width.value < 1440) {
    return 3
  }

  return 4
})

const showDialog = ref(false)
const selectedItem = ref<CarouselItem | null>(null)

const asItems = (data: unknown): CarouselItem[] => (Array.isArray(data) ? (data as CarouselItem[]) : [])

const openDialog = (item: CarouselItem) => {
  selectedItem.value = item
  showDialog.value = true
}
</script>

<template>
  <DataLoader
    :fetch-data="getCarouselItems"
    data-key="items"
  >
    <template #content="{ data: items }">
      <section
        aria-label="Каталог"
        class="landing-carousel"
      >
        <GCarousel
          :gap="16"
          :slides-per-view="slidesPerView"
          navigation="none"
          arrows
          swipe
        >
          <GCarouselSlide
            v-for="item in asItems(items)"
            :key="item.id"
            :label="item.label"
          >
            <GCard
              class="landing-carousel__card"
              padding="none"
            >
              <div
                class="landing-carousel__trigger"
                role="button"
                tabindex="0"
                @click="openDialog(item)"
                @keydown.enter="openDialog(item)"
                @keydown.space.prevent="openDialog(item)"
              >
                <GImg
                  :alt="item.label"
                  :src="item.img"
                  fit="cover"
                  ratio="3 / 4"
                />
                <GCardSection class="landing-carousel__body">
                  <span class="landing-carousel__label">{{ item.label }}</span>
                  <GButton
                    label="Подробнее"
                    size="sm"
                    variant="soft"
                    @click.stop="openDialog(item)"
                  >
                    <template #append>
                      <GIcon
                        name="chevron-right"
                        size="1em"
                      />
                    </template>
                  </GButton>
                </GCardSection>
              </div>
            </GCard>
          </GCarouselSlide>
        </GCarousel>
      </section>
    </template>
  </DataLoader>

  <GDialog
    v-model="showDialog"
    size="md"
    title="Подробнее"
    show-close
  >
    <div
      v-if="selectedItem"
      class="landing-carousel__dialog"
    >
      <h3 class="landing-carousel__dialog-title">
        {{ selectedItem.label }}
      </h3>

      <div
        v-if="selectedItem.info"
        class="landing-carousel__info"
        v-html="sanitizeHtml(selectedItem.info)"
      />

      <GSeparator />

      <p class="landing-carousel__id">ID элемента: {{ selectedItem.id }}</p>
    </div>

    <template #actions>
      <GLink
        v-if="selectedItem?.link"
        :href="selectedItem.link"
        target="_blank"
        tone="accent"
      >
        Перейти
        <GIcon
          name="open-in-new"
          size="1em"
        />
      </GLink>
    </template>
  </GDialog>
</template>
