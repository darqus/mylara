<script setup lang="ts">
import { PRIVACY_POLICY } from '@/data/legal'

import LegalDialog from './LegalDialog.vue'

defineOptions({ name: 'PrivacyPolicyDialog' })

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
    :document="PRIVACY_POLICY"
    :model-value="modelValue"
    @update:model-value="emit('update:modelValue', $event)"
  />
</template>
