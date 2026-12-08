<script setup lang="ts">
import { GHeader, GToolbar } from '@grid-ui/vue'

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
    </GToolbar>
  </GHeader>
</template>
