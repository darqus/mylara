<script setup lang="ts">
import type { SlidesResponse } from '@/types/api'

import { G_BREAKPOINTS, GCarousel, GCarouselSlide, useViewport } from '@grid-ui/vue'
import { computed, ref } from 'vue'

import DataLoader from '@/components/common/data-loader/DataLoader.vue'
import { useImageErrorHandling } from '@/composables/useImageErrorHandling'
import { getSlides } from '@/services/slides.service'

const { width } = useViewport()
const slide = ref(0)

const height = computed(() => {
  if (width.value < G_BREAKPOINTS.sm) {
    return 300
  }

  if (width.value < G_BREAKPOINTS.md) {
    return 400
  }

  if (width.value < G_BREAKPOINTS.lg) {
    return 500
  }

  return 600
})

const asSlides = (data: unknown): SlidesResponse['slides'] =>
  Array.isArray(data) ? (data as SlidesResponse['slides']) : []

const { getSafeImageSrc, handleImageError, handleImageLoad } = useImageErrorHandling()
</script>

<template>
  <DataLoader
    :fetch-data="getSlides"
    data-key="slides"
  >
    <template #content="{ data: slides }">
      <GCarousel
        v-if="asSlides(slides).length"
        v-model="slide"
        :height="height"
        aria-label="Промо-слайды"
        class="landing-slider"
        navigation="none"
        transition="slide"
        arrows
        autoplay
        loop
        swipe
      >
        <GCarouselSlide
          v-for="({ id, img, title, subtitle }, index) in asSlides(slides)"
          :key="id"
          :label="title || `Слайд ${index + 1}`"
        >
          <div class="landing-slider__slide">
            <img
              :alt="title || ''"
              :src="getSafeImageSrc(img)"
              class="landing-slider__image"
              @error="handleImageError"
              @load="handleImageLoad"
            />
            <div class="landing-slider__caption">
              <h2 class="landing-slider__title">
                {{ title }}
              </h2>
              <p class="landing-slider__subtitle">
                {{ subtitle }}
              </p>
            </div>
          </div>
        </GCarouselSlide>
      </GCarousel>
    </template>
  </DataLoader>
</template>
