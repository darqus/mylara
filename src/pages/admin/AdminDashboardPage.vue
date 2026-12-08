<script setup lang="ts">
import { GChip, GCard, GCardSection, GIcon, GPage, notify } from '@grid-ui/vue'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { getAllCollections } from '@/services/admin-config.service'
import { firestoreService } from '@/services/firestore.service'
import { formatRecordsCount } from '@/utils/pluralization'

defineOptions({ name: 'AdminDashboardPage' })

const router = useRouter()

const collections = getAllCollections()
const collectionStats = ref<Record<string, number>>({})

onMounted(async () => {
  await loadCollectionStats()
})

async function loadCollectionStats() {
  try {
    const statsPromises = collections.map(async (collection) => {
      const response = await firestoreService.getCollection(collection.name)

      return {
        name: collection.name,
        count: response.items.length,
      }
    })

    const stats = await Promise.all(statsPromises)

    collectionStats.value = stats.reduce(
      (acc, stat) => {
        acc[stat.name] = stat.count

        return acc
      },
      {} as Record<string, number>
    )
  } catch (error) {
    console.error('Ошибка загрузки статистики коллекций:', error)
    notify({
      tone: 'error',
      message: 'Ошибка загрузки статистики',
    })
  }
}

const tones = ['accent', 'success', 'warning', 'danger', 'neutral'] as const

function getToneForCollection(name: string) {
  return tones[name.length % tones.length] ?? 'accent'
}

function navigateToCollection(collectionName: string) {
  void router.push({
    name: 'admin-collection',
    params: { collection: collectionName },
  })
}
</script>

<template>
  <GPage class="admin-dashboard">
    <h1 class="admin-dashboard__title">Панель администратора</h1>

    <p class="admin-dashboard__subtitle">Добро пожаловать в админку для управления базой данных</p>

    <div class="admin-dashboard__grid">
      <GCard
        v-for="collection in collections"
        :key="collection.name"
        class="admin-dashboard__card"
        role="button"
        tabindex="0"
        @click="navigateToCollection(collection.name)"
        @keydown.enter="navigateToCollection(collection.name)"
      >
        <GCardSection class="admin-dashboard__card-body">
          <GIcon
            :name="collection.icon"
            class="admin-dashboard__icon"
            size="48px"
          />
          <h2 class="admin-dashboard__card-title">
            {{ collection.label }}
          </h2>
          <p class="admin-dashboard__card-text">Управление записями {{ collection.label.toLowerCase() }}</p>

          <!-- Статистика количества записей -->
          <GChip
            v-if="collectionStats[collection.name] !== undefined"
            :tone="getToneForCollection(collection.name)"
          >
            {{ formatRecordsCount(collectionStats[collection.name] ?? 0) }}
          </GChip>
          <GChip
            v-else
            tone="neutral"
          >
            Загрузка...
          </GChip>
        </GCardSection>
      </GCard>
    </div>
  </GPage>
</template>
