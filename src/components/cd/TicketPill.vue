<template>
  <Badge :color="TICKET_STATUS_COLOR[status]" dot>{{ t(`ticketStatus.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { TICKET_STATUS_COLOR } from '@/lib/condo'
import type { TicketStatus } from '@/data/types'

defineProps<{ status: TicketStatus }>()

const { t } = useI18n()
</script>
