<script setup lang="ts">
import { GButton, GIcon } from '@grid-ui/vue'
import { useRouter } from 'vue-router'

import { usePageMeta } from '@/composables/usePageMeta'
import { SeoService } from '@/services/seo.service'
import { SEO_404 } from '@/utils/seo-constants'

// Устанавливаем метаданные для страницы 404
usePageMeta(() => SeoService.setMeta(SEO_404))

const router = useRouter()
</script>

<template>
  <div class="error-page">
    <div class="error-page__content">
      <div class="error-page__code">404</div>

      <p class="error-page__message">Ууупс. Тут ничего нет...</p>

      <GButton
        class="error-page__button"
        variant="soft"
        @click="router.push('/')"
      >
        <template #prepend>
          <GIcon name="home" />
        </template>
        На Главную
      </GButton>
    </div>
  </div>
</template>
