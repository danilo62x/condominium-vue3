<template>
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
    <header class="max-w-2xl">
      <h1 class="text-title-sm font-bold text-heading sm:text-title-md">{{ t('notices.title') }}</h1>
      <p class="mt-3 text-sm text-muted sm:text-base">{{ t('notices.subtitle') }}</p>
    </header>

    <p class="mt-8 text-xs font-semibold tracking-wider text-muted uppercase">{{ t('notices.filterCategory') }}</p>

    <div class="mt-2 -mx-1 overflow-x-auto pb-1">
      <div class="flex min-w-max gap-2 px-1">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          :class="`focus-ring inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
            category === tab.id ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
          }`"
          @click="category = tab.id"
        >
          <IconBase :name="tab.icon" :size="15" />
          {{ tab.id === 'todas' ? t('common.allF') : t(`noticeCategory.${tab.id}`) }}
        </button>
      </div>
    </div>

    <p class="mt-4 text-xs text-muted">{{ t('notices.count', { count: list.length }, list.length) }}</p>

    <div v-if="list.length === 0" class="surface-card mt-6 rounded-2xl border">
      <EmptyState icon="megaphone" :title="t('notices.empty')" :description="t('notices.emptyDesc')">
        <template #action>
          <button
            type="button"
            class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="category = 'todas'"
          >
            {{ t('common.clearFilters') }}
          </button>
        </template>
      </EmptyState>
    </div>
    <div v-else class="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <NoticeCard v-for="notice in list" :key="notice.id" :notice="notice" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { noticesByCategory } from '@/data/query'
import { NOTICE_CATEGORIES, NOTICE_CATEGORY_ICON } from '@/lib/condo'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import NoticeCard from '@/components/cd/NoticeCard.vue'

const { t } = useI18n()
usePageTitle(() => t('notices.title'))

const condo = useCondoStore()
const category = ref('todas')

const list = computed(() => noticesByCategory(condo.notices, category.value))

const tabs = [{ id: 'todas', icon: 'inbox' }, ...NOTICE_CATEGORIES.map((c) => ({ id: c, icon: NOTICE_CATEGORY_ICON[c] }))]
</script>
