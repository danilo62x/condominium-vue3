<template>
  <Badge :color="PRIORITY_COLOR[priority]" :icon="PRIORITY_ICON[priority]">{{ t(`priority.${priority}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { PRIORITY_COLOR, PRIORITY_ICON } from '@/lib/condo'
import type { Priority } from '@/data/types'

defineProps<{ priority: Priority }>()

const { t } = useI18n()
</script>
