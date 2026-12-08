<script setup lang="ts">
import {
  GAvatar,
  GButtonDropdown,
  GDrawer,
  GHeader,
  GIcon,
  GIconButton,
  GLayout,
  GList,
  GMenuItem,
  GPageContainer,
  GSeparator,
  GToolbar,
  notify,
} from '@grid-ui/vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import AdminMenuItem from '@/components/admin/AdminMenuItem.vue'
import { useAdminAuth } from '@/composables/useAdminAuth'
import { useAppTheme } from '@/composables/useAppTheme'
import { getAllCollections } from '@/services/admin-config.service'
import { ROUTE_PATH } from '@/types/route-paths'
import { APP_VERSION } from '@/utils/constants'

defineOptions({ name: 'AdminLayout' })

const router = useRouter()
const { currentUser, logout } = useAdminAuth()

const leftDrawerOpen = ref(false)
const version = APP_VERSION
const collections = getAllCollections()

const { preference: themePreference, set: setTheme } = useAppTheme()

const themeOptions = [
  { value: 'light', label: 'Светлая', icon: 'light-mode' },
  { value: 'dark', label: 'Тёмная', icon: 'dark-mode' },
  { value: 'auto', label: 'Системная', icon: 'brightness-auto' },
] as const

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

async function handleLogout() {
  const result = await logout()

  if (result.success) {
    notify({
      tone: 'success',
      message: 'Выход выполнен успешно',
    })

    void router.push(ROUTE_PATH.ADMIN_LOGIN)
  } else {
    notify({
      tone: 'error',
      message: result.error ?? 'Произошла ошибка при выходе',
    })
  }
}
</script>

<template>
  <GLayout view="hhh lpr fff">
    <GHeader elevated>
      <GToolbar>
        <GIconButton
          icon="menu"
          label="Меню"
          variant="soft"
          @click="toggleLeftDrawer"
        />

        <div class="admin-layout__brand">
          <GIconButton
            class="admin-layout__brand-home"
            icon="home"
            label="На главную Лендинга"
            variant="soft"
            @click="router.push(ROUTE_PATH.ROOT)"
          />
          <span class="admin-layout__brand-icon">
            <GIcon name="settings" />
          </span>
          <div class="admin-layout__brand-text">
            <span class="admin-layout__brand-title">Админка</span>
            <span class="admin-layout__version">Версия {{ version }}</span>
          </div>
        </div>

        <GButtonDropdown
          class="admin-layout__user-menu"
          panel-class="admin-layout__user-panel"
          placement="bottom-end"
          variant="soft"
        >
          <template #label>
            <GAvatar
              :name="currentUser?.email ?? 'Администратор'"
              size="sm"
            />
            <span
              v-if="currentUser"
              class="admin-layout__user"
            >
              {{ currentUser.email }}
            </span>
          </template>

          <div class="admin-layout__user-card">
            <GAvatar
              :name="currentUser?.email ?? 'Администратор'"
              size="md"
            />
            <div class="admin-layout__user-card-text">
              <span class="admin-layout__user-card-email">
                {{ currentUser?.email ?? 'Администратор' }}
              </span>
              <span class="admin-layout__user-card-role">Администратор</span>
            </div>
          </div>

          <GSeparator inset="sm" />

          <div class="admin-layout__menu-label">Тема</div>

          <GMenuItem
            v-for="option in themeOptions"
            :key="option.value"
            :active="themePreference === option.value"
            :icon="option.icon"
            :label="option.label"
            @click="setTheme(option.value)"
          />

          <GSeparator inset="sm" />

          <GMenuItem
            icon="logout"
            label="Выйти"
            @click="handleLogout"
          />
        </GButtonDropdown>
      </GToolbar>
    </GHeader>

    <GDrawer
      v-model="leftDrawerOpen"
      class="admin-layout__drawer"
      show-if-above
    >
      <div class="admin-layout__section-title">Управление данными</div>

      <GList density="dense">
        <AdminMenuItem
          :link="ROUTE_PATH.ADMIN"
          icon="settings"
          title="На главную Админки"
        />

        <AdminMenuItem
          v-for="collection in collections"
          :key="collection.name"
          :icon="collection.icon"
          :link="`${ROUTE_PATH.ADMIN_COLLECTION_PREFIX}${collection.name}`"
          :title="collection.label"
        />
      </GList>
    </GDrawer>

    <GPageContainer>
      <router-view />
    </GPageContainer>
  </GLayout>
</template>
