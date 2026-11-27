<template>
  <div class="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
    <header class="max-w-2xl">
      <h1 class="text-title-sm font-bold text-heading sm:text-title-md">{{ t('documents.title') }}</h1>
      <p class="mt-3 text-sm text-muted sm:text-base">{{ t('documents.subtitle') }}</p>
    </header>

    <div class="mt-10 space-y-8">
      <section v-for="group in grouped" :key="group.category">
        <h2 class="flex items-center gap-2 text-sm font-semibold tracking-wider text-muted uppercase">
          <IconBase :name="DOC_CATEGORY_ICON[group.category] ?? 'file-text'" :size="16" />
          {{ t(`documents.categories.${group.category}`) }}
        </h2>

        <ul class="surface-card mt-3 divide-y divide-themed rounded-2xl border shadow-theme-sm">
          <li v-for="doc in group.rows" :key="doc.id" class="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div class="flex min-w-0 items-start gap-3">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name="file-text" :size="18" />
              </span>
              <div class="min-w-0">
                <p class="font-medium text-heading">{{ t(`documents.items.${doc.slug}`) }}</p>
                <p class="mt-0.5 text-xs text-muted">
                  {{ formatDate(doc.at, locale) }} ·
                  {{ t('documents.pages', { count: doc.pages }, doc.pages) }} ·
                  {{ t('documents.size', { size: doc.sizeKb }) }}
                </p>
              </div>
            </div>

            <button
              type="button"
              class="focus-ring inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 sm:self-auto dark:hover:bg-gray-800"
              @click="reading = doc"
            >
              <IconBase name="eye" :size="16" />
              {{ t('documents.read') }}
            </button>
          </li>
        </ul>
      </section>
    </div>

    <ModalBase
      :open="reading !== null"
      :title="reading ? t(`documents.items.${reading.slug}`) : ''"
      :subtitle="reading ? `${formatDate(reading.at, locale)} · ${t('documents.pages', { count: reading.pages }, reading.pages)}` : ''"
      size="lg"
      @close="reading = null"
    >
      <p class="text-sm leading-relaxed text-body">{{ t('documents.excerpt') }}</p>
      <p class="mt-4 text-xs text-muted">{{ t('documents.readerNote') }}</p>
      <template #footer="{ close }">
        <button
          type="button"
          class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="close"
        >
          {{ t('common.close') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { formatDate } from '@/lib/format'
import { DOC_CATEGORY_ICON } from '@/lib/condo'
import IconBase from '@/components/ui/IconBase.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import type { CondoDoc } from '@/data/types'

const ORDER: CondoDoc['category'][] = ['convencao', 'regimento', 'ata', 'balancete']

const { t, locale } = useI18n()
usePageTitle(() => t('documents.title'))

const condo = useCondoStore()
const reading = ref<CondoDoc | null>(null)

const grouped = computed(() =>
  ORDER.map((category) => ({
    category,
    rows: condo.documents.filter((d) => d.category === category).sort((a, b) => b.at.localeCompare(a.at)),
  })).filter((g) => g.rows.length > 0)
)
</script>
