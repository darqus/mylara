<script setup lang="ts">
import type { LegalDocument } from '@/types/legal'

import { GDialog, GExpansionItem } from '@grid-ui/vue'

import LegalBlocks from './LegalBlocks.vue'

defineOptions({ name: 'LegalDialog' })

withDefaults(
  defineProps<{
    modelValue?: boolean
    document: LegalDocument
  }>(),
  {
    modelValue: false,
  }
)

const emit = defineEmits<(e: 'update:modelValue', value: boolean) => void>()
</script>

<template>
  <GDialog
    :aria-label="document.title"
    :model-value="modelValue"
    :title="document.title"
    size="lg"
    show-close
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="legal-dialog">
      <LegalBlocks :blocks="document.intro" />
      <GExpansionItem
        v-for="section in document.sections"
        :key="section.title"
        :label="section.title"
      >
        <div class="legal-dialog__section">
          <LegalBlocks :blocks="section.blocks" />
        </div>
      </GExpansionItem>
    </div>
  </GDialog>
</template>
