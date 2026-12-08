<script setup lang="ts">
import {
  GDrawer,
  GHeader,
  GIconButton,
  GLayout,
  GList,
  GPageContainer,
  GSeparator,
  GToolbar,
  GToolbarTitle,
  notify,
} from '@grid-ui/vue'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import AdminMenuItem from '@/components/admin/AdminMenuItem.vue'
import { useAdminAuth } from '@/composables/useAdminAuth'
import { getAllCollections } from '@/services/admin-config.service'
import { ROUTE_PATH } from '@/types/route-paths'
import { APP_VERSION } from '@/utils/constants'

defineOptions({ name: 'AdminLayout' })

const router = useRouter()
const { currentUser, logout } = useAdminAuth()

const leftDrawerOpen = ref(false)
const version = APP_VERSION
const collections = getAllCollections()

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

        <GToolbarTitle>Админка</GToolbarTitle>

        <div class="admin-layout__toolbar-end">
          <span
            v-if="currentUser"
            class="admin-layout__user"
          >
            {{ currentUser.email }}
          </span>

          <span class="admin-layout__version">Версия {{ version }}</span>

          <GIconButton
            icon="logout"
            label="Выйти"
            variant="soft"
            @click="handleLogout"
          />
        </div>
      </GToolbar>
    </GHeader>

    <GDrawer
      v-model="leftDrawerOpen"
      class="admin-layout__drawer"
      show-if-above
    >
      <h2 class="admin-layout__menu-title">Управление данными</h2>

      <GList>
        <AdminMenuItem
          :link="ROUTE_PATH.ADMIN"
          icon="settings"
          title="На главную Админки"
        />

        <GSeparator />

        <AdminMenuItem
          v-for="collection in collections"
          :key="collection.name"
          :icon="collection.icon"
          :link="`${ROUTE_PATH.ADMIN_COLLECTION_PREFIX}${collection.name}`"
          :title="collection.label"
        />

        <GSeparator />

        <AdminMenuItem
          :link="ROUTE_PATH.ROOT"
          icon="home"
          title="На главную Лендинга"
        />
      </GList>
    </GDrawer>

    <GPageContainer>
      <router-view />
    </GPageContainer>
  </GLayout>
</template>
