<script setup lang="ts">
import { TERMS_OF_USE } from '@/data/legal'

import LegalDialog from './LegalDialog.vue'

defineOptions({ name: 'TermsOfUseDialog' })

withDefaults(
  defineProps<{
    modelValue?: boolean
  }>(),
  {
    modelValue: false,
  }
)

const emit = defineEmits<(e: 'update:modelValue', value: boolean) => void>()
</script>

<template>
  <LegalDialog
    :document="TERMS_OF_USE"
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>
