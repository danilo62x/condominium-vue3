<template>
  <article class="surface-card flex h-full flex-col rounded-2xl border p-5 shadow-theme-sm">
    <div class="flex flex-wrap items-center gap-2">
      <Badge :color="NOTICE_CATEGORY_COLOR[notice.category]" :icon="NOTICE_CATEGORY_ICON[notice.category]">
        {{ t(`noticeCategory.${notice.category}`) }}
      </Badge>
      <span class="text-xs text-muted">{{ formatDate(notice.at, locale) }}</span>
    </div>

    <h3 class="mt-3 text-base font-semibold text-heading">{{ notice.title }}</h3>
    <p :class="`mt-2 text-sm text-muted ${compact ? 'line-clamp-3' : ''}`">{{ notice.body }}</p>

    <a
      v-if="notice.attachment"
      href="#"
      :title="`${t('notices.attachment')}: ${notice.attachment}`"
      class="mt-4 inline-flex items-center gap-2 self-start rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
      @click.prevent
    >
      <IconBase name="file-text" :size="14" />
      <span class="max-w-[220px] truncate">{{ notice.attachment }}</span>
    </a>
  </article>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import IconBase from '@/components/ui/IconBase.vue'
import { formatDate } from '@/lib/format'
import { NOTICE_CATEGORY_COLOR, NOTICE_CATEGORY_ICON } from '@/lib/condo'
import type { Notice } from '@/data/types'

/** Comunicado da administração, com categoria, data e anexo. */
withDefaults(
  defineProps<{
    notice: Notice
    compact?: boolean
  }>(),
  { compact: false }
)

const { t, locale } = useI18n()
</script>
