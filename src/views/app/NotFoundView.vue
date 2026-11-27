<template>
  <div class="flex min-h-screen flex-col items-center justify-center px-4 py-16 text-center" :style="{ backgroundColor: 'var(--tx-body-bg)' }">
    <span class="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
      <IconBase name="door" :size="30" />
    </span>

    <p class="mt-6 font-mono text-title-lg font-bold text-brand-500">{{ t('notFound.code') }}</p>
    <h1 class="mt-2 text-title-sm font-bold text-heading">{{ t('notFound.title') }}</h1>
    <p class="mt-3 max-w-md text-sm text-muted">{{ t('notFound.desc') }}</p>

    <div class="mt-8 flex flex-col gap-3 sm:flex-row">
      <RouterLink
        to="/"
        class="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600"
      >
        <IconBase name="home" :size="16" />
        {{ t('notFound.home') }}
      </RouterLink>
      <RouterLink
        v-if="isAuth"
        to="/app"
        class="focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-themed px-6 text-sm font-semibold text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        <IconBase name="dashboard" :size="16" />
        {{ t('notFound.app') }}
      </RouterLink>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import IconBase from '@/components/ui/IconBase.vue'

const { t } = useI18n()
usePageTitle(() => t('notFound.title'))

const auth = useAuthStore()
const isAuth = computed(() => auth.user !== null)
</script>
