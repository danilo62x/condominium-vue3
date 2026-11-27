<template>
  <Badge :color="BOOKING_STATUS_COLOR[status]" dot>{{ t(`bookingStatus.${status}`) }}</Badge>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Badge from '@/components/ui/Badge.vue'
import { BOOKING_STATUS_COLOR } from '@/lib/condo'
import type { BookingStatus } from '@/data/types'

defineProps<{ status: BookingStatus }>()

const { t } = useI18n()
</script>
