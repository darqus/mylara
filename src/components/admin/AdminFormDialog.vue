<script setup lang="ts">
import type { CollectionConfig, FormField } from '@/types/admin'
import type { GEditorControl } from '@grid-ui/vue'

import { GButton, GCheckbox, GDialog, GEditor, GForm, GInput, GSelect, GTextarea } from '@grid-ui/vue'
import { computed, ref, watch } from 'vue'

import Base64ImageUploader from '@/components/common/Base64ImageUploader.vue'

import ImageUploader from './ImageUploader.vue'

defineOptions({ name: 'AdminFormDialog' })

type Props = {
  modelValue: boolean
  config: CollectionConfig | undefined
  item: Record<string, unknown> | null
  loading?: boolean
}

type Emits = {
  (e: 'update:modelValue', value: boolean): void
  (e: 'save', data: Record<string, unknown>): void
  (e: 'cancel'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const formRef = ref<InstanceType<typeof GForm>>()
const formData = ref<Record<string, unknown>>({})

const isEditing = computed(() => Boolean(props.item?.id))

const editorControls: GEditorControl[] = [
  'undo',
  'redo',
  'bold',
  'italic',
  'underline',
  'strike',
  'quote',
  'ul',
  'ol',
  'link',
  'clear',
]

// Вспомогательная функция для получения base64 опций
function getBase64ImageOptions(field: FormField) {
  const options = field.base64ImageOptions ?? {}
  const result: Record<string, unknown> = {
    maxSizeKB: options.maxSizeKB ?? 2000,
    quality: options.quality ?? 0.8,
    showPreview: options.showPreview ?? true,
    allowCopy: options.allowCopy ?? true,
    placeholder: field.placeholder ?? `Загрузите ${field.label.toLowerCase()}`,
  }

  if (options.allowedTypes) {
    result.allowedTypes = options.allowedTypes
  }
  if (options.maxWidth) {
    result.maxWidth = options.maxWidth
  }
  if (options.maxHeight) {
    result.maxHeight = options.maxHeight
  }

  return result
}

// Следим за изменениями элемента для редактирования
watch(
  () => props.item,
  (newItem) => {
    if (newItem) {
      // Копируем данные для редактирования
      formData.value = { ...newItem }
    } else {
      // Сбрасываем форму для создания нового элемента
      resetForm()
    }
  },
  { immediate: true }
)

// Следим за закрытием диалога
watch(
  () => props.modelValue,
  (isOpen) => {
    if (!isOpen) {
      resetForm()
    }
  }
)

function resetForm() {
  formData.value = {}

  if (props.config?.fields) {
    props.config.fields.forEach((field) => {
      // Устанавливаем значение по умолчанию, если оно есть
      if (field.defaultValue !== undefined) {
        formData.value[field.name] = field.defaultValue
        return
      }

      // Устанавливаем значения по умолчанию в зависимости от типа
      switch (field.type) {
        case 'boolean':
          formData.value[field.name] = false
          break

        case 'number':
          formData.value[field.name] = 0
          break

        case 'editor':
          formData.value[field.name] = ''
          break

        case 'select': {
          // Для select устанавливаем первое значение из опций, если нет defaultValue
          const firstOption = field.options?.[0]
          if (firstOption) {
            formData.value[field.name] = firstOption.value
          } else {
            formData.value[field.name] = ''
          }
          break
        }

        default:
          formData.value[field.name] = ''
      }
    })
  }
}

function getFieldRules(field: FormField) {
  const rules: Array<(val: unknown) => boolean | string> = []

  if (field.required) {
    rules.push((val: unknown) => {
      if (field.type === 'boolean') {
        return true // Булевы поля не требуют валидации на обязательность
      }

      return (
        (val !== null && val !== undefined && String(val as string | number).trim() !== '') ||
        'Поле обязательно для заполнения'
      )
    })
  }

  if (field.type === 'email') {
    rules.push((val: unknown) => {
      if (!val) {
        return true
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

      return emailPattern.test(String(val as string)) || 'Введите корректный email'
    })
  }

  if (field.type === 'url') {
    rules.push((val: unknown) => {
      if (!val) {
        return true
      }

      try {
        const url = new URL(String(val as string))

        return url.href.length > 0
      } catch {
        return 'Введите корректный URL'
      }
    })
  }

  if (field.rules) {
    rules.push(...field.rules)
  }

  return rules
}

function getInputType(fieldType: string): 'text' | 'email' | 'url' | 'number' | 'date' {
  if (fieldType === 'email') {
    return 'email'
  }

  if (fieldType === 'url') {
    return 'url'
  }

  if (fieldType === 'number') {
    return 'number'
  }

  if (fieldType === 'date') {
    return 'date'
  }

  return 'text'
}

async function handleSubmit() {
  if (!formRef.value) {
    return
  }

  const isValid = await formRef.value.validate()

  if (!isValid) {
    return
  }

  // Подготавливаем данные для сохранения
  const dataToSave = { ...formData.value }

  // Удаляем служебные поля при создании
  if (!isEditing.value) {
    delete dataToSave.id
    delete dataToSave.createdAt
    delete dataToSave.updatedAt
  }

  emit('save', dataToSave)
}
</script>

<template>
  <GDialog
    :model-value="modelValue"
    :title="isEditing ? 'Редактировать запись' : 'Создать запись'"
    size="md"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <GForm
      ref="formRef"
      @submit="handleSubmit"
    >
      <div class="admin-form">
        <template
          v-for="field in config?.fields || []"
          :key="field.name"
        >
          <!-- Текстовые поля -->
          <GInput
            v-if="['text', 'email', 'url'].includes(field.type)"
            :label="field.label"
            :model-value="String(formData[field.name] || '')"
            :placeholder="field.placeholder"
            :required="field.required"
            :rules="getFieldRules(field)"
            :type="getInputType(field.type)"
            @update:model-value="formData[field.name] = $event"
          />

          <!-- Числовые поля -->
          <GInput
            v-else-if="field.type === 'number'"
            :label="field.label"
            :model-value="String(Number(formData[field.name] || 0))"
            :placeholder="field.placeholder"
            :required="field.required"
            :rules="getFieldRules(field)"
            type="number"
            @update:model-value="formData[field.name] = Number($event)"
          />

          <!-- Текстовая область -->
          <GTextarea
            v-else-if="field.type === 'textarea'"
            :label="field.label"
            :model-value="String(formData[field.name] || '')"
            :placeholder="field.placeholder"
            :required="field.required"
            :rules="getFieldRules(field)"
            @update:model-value="formData[field.name] = $event"
          />

          <!-- Редактор богатого текста -->
          <GEditor
            v-else-if="field.type === 'editor'"
            :controls="editorControls"
            :label="field.label"
            :model-value="String(formData[field.name] || '')"
            :placeholder="field.placeholder"
            :required="field.required"
            min-height="200px"
            @update:model-value="formData[field.name] = $event"
          />

          <!-- Дата -->
          <GInput
            v-else-if="field.type === 'date'"
            :label="field.label"
            :model-value="String(formData[field.name] || '')"
            :required="field.required"
            :rules="getFieldRules(field)"
            type="date"
            @update:model-value="formData[field.name] = $event"
          />

          <!-- Булево значение -->
          <GCheckbox
            v-else-if="field.type === 'boolean'"
            :label="field.label"
            :model-value="Boolean(formData[field.name])"
            @update:model-value="formData[field.name] = $event"
          />

          <!-- Выпадающий список -->
          <GSelect
            v-else-if="field.type === 'select'"
            :label="field.label"
            :model-value="formData[field.name] as never"
            :options="field.options || []"
            :placeholder="field.placeholder"
            :required="field.required"
            :rules="getFieldRules(field)"
            @update:model-value="formData[field.name] = $event"
          />

          <!-- Загрузка изображений -->
          <div
            v-else-if="field.type === 'image'"
            class="admin-form__block"
          >
            <span class="admin-form__label">
              {{ field.label }}
              <span
                v-if="field.required"
                class="admin-form__required"
              >
                *
              </span>
            </span>
            <ImageUploader
              :model-value="formData[field.name] ? String(formData[field.name]) : null"
              @update:model-value="formData[field.name] = $event"
            />
          </div>

          <!-- Загрузка Base64 изображений -->
          <div
            v-else-if="field.type === 'base64-image'"
            class="admin-form__block"
          >
            <span class="admin-form__label">
              {{ field.label }}
              <span
                v-if="field.required"
                class="admin-form__required"
              >
                *
              </span>
            </span>
            <Base64ImageUploader
              :model-value="formData[field.name] ? String(formData[field.name]) : null"
              v-bind="getBase64ImageOptions(field)"
              @update:model-value="formData[field.name] = $event"
            />
          </div>
        </template>
      </div>
    </GForm>

    <template #actions>
      <GButton
        variant="soft"
        @click="$emit('cancel')"
      >
        Отмена
      </GButton>
      <GButton
        :loading="loading"
        tone="success"
        @click="handleSubmit"
      >
        Сохранить
      </GButton>
    </template>
  </GDialog>
</template>
