<script setup lang="ts">
import { usePageMeta } from '@/composables/usePageMeta'
import { SeoService } from '@/services/seo.service'
import { SEO_HOME } from '@/utils/seo-constants'

import LandingCarousel from './components/landing-carousel/LandingCarousel.vue'
import LandingSlider from './components/landing-slider/LandingSlider.vue'
import LandingSlogan from './components/landing-slogan/LandingSlogan.vue'

// Устанавливаем метаданные для главной страницы
usePageMeta(() => SeoService.setMeta(SEO_HOME))
</script>

<template>
  <LandingSlider />
  <section class="home-slogan">
    <LandingSlogan />
  </section>
  <LandingCarousel />
</template>
