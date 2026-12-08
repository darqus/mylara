<script setup lang="ts">
import type { SloganResponse } from '@/types/api'

import { GIcon, GImg } from '@grid-ui/vue'

import DataLoader from '@/components/common/data-loader/DataLoader.vue'
import { getSlogan } from '@/services/slogan.service'

const asSlogan = (data: unknown): SloganResponse =>
  data && typeof data === 'object' ? (data as SloganResponse) : { title: '', error: null }
</script>

<template>
  <DataLoader
    :fetch-data="getSlogan"
    :is-empty="false"
  >
    <template #content="{ data }">
      <div
        v-if="asSlogan(data).image"
        :class="{
          'landing-slogan--right': asSlogan(data).layout === 'text-right',
          'landing-slogan--left': asSlogan(data).layout === 'text-left',
        }"
        class="landing-slogan"
      >
        <!-- Изображение слогана -->
        <GImg
          :src="asSlogan(data).image"
          alt="Изображение слогана"
          class="landing-slogan__image"
        >
          <template #error>
            <div class="landing-slogan__fallback">
              <GIcon
                name="image"
                size="60px"
              />
            </div>
          </template>
        </GImg>

        <!-- Текст слогана -->
        <div class="landing-slogan__text">
          {{ asSlogan(data).title || '' }}
        </div>
      </div>

      <!-- Если нет изображения, показываем только текст -->
      <div
        v-else
        class="landing-slogan__text landing-slogan__text--centered"
      >
        {{ asSlogan(data).title || '' }}
      </div>
    </template>
  </DataLoader>
</template>
