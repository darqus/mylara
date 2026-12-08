<script setup lang="ts">
import type { LegalBlock } from '@/types/legal'

defineOptions({ name: 'LegalBlocks' })

defineProps<{
  blocks: LegalBlock[]
}>()
</script>

<template>
  <template
    v-for="(block, blockIndex) in blocks"
    :key="blockIndex"
  >
    <p v-if="block.type === 'p'">
      <b v-if="block.strong">{{ block.text }}</b>
      <template v-else>{{ block.text }}</template>
    </p>
    <ol
      v-else-if="block.type === 'ol'"
      :start="block.start"
    >
      <li
        v-for="(item, itemIndex) in block.items"
        :key="itemIndex"
      >
        {{ item }}
      </li>
    </ol>
    <ul v-else>
      <li
        v-for="(item, itemIndex) in block.items"
        :key="itemIndex"
      >
        {{ item }}
      </li>
    </ul>
  </template>
</template>
