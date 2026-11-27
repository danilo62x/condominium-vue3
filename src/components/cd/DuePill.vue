<template>
  <Badge :color="DUE_STATUS_COLOR[status]" dot>{{ t(`dueStatus.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { DUE_STATUS_COLOR } from '@/lib/condo'
import type { DueStatus } from '@/data/types'

/**
 * Etiqueta de situação. `status` recebe o valor **derivado** por
 * `dueStatus()`, nunca o campo gravado — é ali que `vencida` aparece.
 */
defineProps<{ status: DueStatus }>()

const { t } = useI18n()
</script>
