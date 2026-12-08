<script setup lang="ts">
import { GHeader, GToolbar } from '@grid-ui/vue'

import ThemeSwitch from '@/components/common/ThemeSwitch.vue'

const logoSrc = `${import.meta.env.BASE_URL}logo.svg`
</script>

<template>
  <GHeader
    position="fixed"
    elevated
  >
    <GToolbar>
      <img
        :src="logoSrc"
        alt="MyLara"
        class="landing-header__logo"
      />
      <div class="landing-header__theme">
        <ThemeSwitch size="sm" />
      </div>
    </GToolbar>
  </GHeader>
</template>
