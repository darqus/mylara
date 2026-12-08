<script setup lang="ts">
import { GLayout, GPage, GPageContainer } from '@grid-ui/vue'

import LandingFooter from './landing-footer/LandingFooter.vue'
import LandingHeader from './landing-header/LandingHeader.vue'
</script>

<template>
  <GLayout
    scroll="page"
    view="hhh lpr fff"
  >
    <LandingHeader />
    <GPageContainer>
      <GPage class="landing-page">
        <div class="landing-page__content">
          <router-view />
        </div>
        <LandingFooter />
      </GPage>
    </GPageContainer>
  </GLayout>
</template>
