<script setup lang="ts">
import {
  GButton,
  GCard,
  GCardSection,
  GCircularProgress,
  GDialog,
  GForm,
  GIcon,
  GInput,
  GLayout,
  GPage,
  GPageContainer,
  notify,
} from '@grid-ui/vue'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import ThemeSwitch from '@/components/common/ThemeSwitch.vue'
import { useAdminAuth, whenReady } from '@/composables/useAdminAuth'
import { ROUTE_PATH } from '@/types/route-paths'

defineOptions({ name: 'AdminLoginPage' })

const router = useRouter()
const { login, register, loading, isAuthenticated, initializing } = useAdminAuth()

const formRef = ref<InstanceType<typeof GForm>>()
const registerFormRef = ref<InstanceType<typeof GForm>>()

const email = ref('')
const password = ref('')
const hasError = ref(false)
const errorMessage = ref('')

const showRegistrationDialog = ref(false)
const showRegistrationOption = ref(false)
const registrationLoading = ref(false)
const registerEmail = ref('')
const registerPassword = ref('')

onMounted(async () => {
  // Auth is the single source of truth; the guard already enforces access,
  // but we must also redirect an already-authenticated user who lands here
  // without waiting for a snapshot that may not have settled yet.
  await whenReady()

  if (isAuthenticated.value) {
    const redirectQuery = router.currentRoute.value.query.redirect as string
    const redirectTo = redirectQuery && redirectQuery !== '' ? redirectQuery : ROUTE_PATH.ADMIN

    void router.push(redirectTo)

    return
  }

  // В реальном приложении здесь можно проверить, есть ли уже созданные пользователи
  // Для простоты показываем опцию регистрации всегда
  showRegistrationOption.value = true
})

async function handleLogin() {
  if (!formRef.value) {
    return
  }

  const isValid = await formRef.value.validate()

  if (!isValid) {
    return
  }

  hasError.value = false
  errorMessage.value = ''

  const result = await login(email.value, password.value)

  if (result.success) {
    notify({
      tone: 'success',
      // Dev fallback creates a mock user: reads work, Firestore writes do not
      message: result.devFallback
        ? 'Вход выполнен (dev-режим): запись в Firestore недоступна'
        : 'Вход выполнен успешно',
    })

    // Перенаправляем на исходную страницу или на админ дашборд
    const redirectQuery = router.currentRoute.value.query.redirect as string
    const redirectTo = redirectQuery && redirectQuery !== '' ? redirectQuery : ROUTE_PATH.ADMIN

    void router.push(redirectTo)
  } else {
    hasError.value = true
    errorMessage.value = result.error ?? 'Произошла ошибка при входе'

    notify({
      tone: 'error',
      message: result.error ?? 'Произошла ошибка при входе',
    })
  }
}

async function handleRegister() {
  if (!registerFormRef.value) {
    return
  }

  const isValid = await registerFormRef.value.validate()

  if (!isValid) {
    return
  }

  registrationLoading.value = true

  const result = await register(registerEmail.value, registerPassword.value)

  if (result.success) {
    notify({
      tone: 'success',
      message: 'Администратор создан успешно',
    })

    showRegistrationDialog.value = false

    // Перенаправляем на исходную страницу или на админ дашборд
    const redirectQuery = router.currentRoute.value.query.redirect as string
    const redirectTo = redirectQuery && redirectQuery !== '' ? redirectQuery : ROUTE_PATH.ADMIN

    void router.push(redirectTo)
  } else {
    notify({
      tone: 'error',
      message: result.error ?? 'Произошла ошибка при создании администратора',
    })
  }

  registrationLoading.value = false
}
</script>

<template>
  <GLayout view="hhh lpr fff">
    <GPageContainer>
      <GPage>
        <div class="admin-login">
          <!-- Показываем спиннер пока идет инициализация -->
          <div
            v-if="initializing"
            class="admin-login__init"
          >
            <GCircularProgress
              :size="50"
              indeterminate
            />
            <p>Инициализация...</p>
          </div>

          <!-- Форма логина -->
          <GCard
            v-else
            class="admin-login__card"
            padding="lg"
          >
            <GCardSection class="admin-login__intro">
              <h1 class="admin-login__title">Админка</h1>
              <p class="admin-login__subtitle">Вход в панель администратора</p>
            </GCardSection>

            <GCardSection>
              <GForm
                ref="formRef"
                @submit="handleLogin"
              >
                <GInput
                  v-model="email"
                  :error="hasError && !email ? 'Введите email' : ''"
                  autocomplete="username"
                  label="Email"
                  type="email"
                  clearable
                >
                  <template #prepend>
                    <GIcon name="email" />
                  </template>
                </GInput>

                <GInput
                  v-model="password"
                  :error="hasError ? errorMessage || 'Введите пароль' : ''"
                  autocomplete="current-password"
                  class="admin-login__field"
                  label="Пароль"
                  type="password"
                  password-toggle
                  @keyup.enter="handleLogin"
                >
                  <template #prepend>
                    <GIcon name="lock" />
                  </template>
                </GInput>

                <GButton
                  :loading="loading"
                  class="admin-login__submit"
                  type="submit"
                  block
                >
                  Войти
                </GButton>
              </GForm>
            </GCardSection>

            <GCardSection class="admin-login__theme">
              <ThemeSwitch
                block
                icon-only
              />
            </GCardSection>

            <GCardSection class="admin-login__hint"> Используйте свои учетные данные Firebase Auth </GCardSection>
          </GCard>
        </div>
      </GPage>
    </GPageContainer>

    <!-- Диалог регистрации администратора -->
    <GDialog
      v-model="showRegistrationDialog"
      size="md"
      title="Создание администратора"
      persistent
      show-close
    >
      <GForm
        ref="registerFormRef"
        @submit="handleRegister"
      >
        <GInput
          v-model="registerEmail"
          :rules="[
            (val) => !!val || 'Введите email',
            (val) => /.+@.+\..+/.test(String(val)) || 'Введите корректный email',
          ]"
          label="Email администратора"
          type="email"
        />

        <GInput
          v-model="registerPassword"
          :rules="[
            (val) => !!val || 'Введите пароль',
            (val) => String(val).length >= 6 || 'Пароль должен содержать минимум 6 символов',
          ]"
          class="admin-login__field"
          label="Пароль"
          type="password"
          password-toggle
        />
      </GForm>

      <template #actions>
        <GButton
          variant="soft"
          @click="showRegistrationDialog = false"
        >
          Отмена
        </GButton>
        <GButton
          :loading="registrationLoading"
          @click="handleRegister"
        >
          Создать
        </GButton>
      </template>
    </GDialog>
  </GLayout>
</template>
