<template>
  <div class="surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
    <div class="overflow-x-auto">
      <div class="min-w-[640px]">
        <div class="grid grid-cols-7 border-b border-themed">
          <div v-for="label in weekdays" :key="label" class="px-2 py-2.5 text-center text-xs font-medium text-muted capitalize">
            {{ label }}
          </div>
        </div>

        <div class="grid grid-cols-7">
          <button
            v-for="cell in cells"
            :key="cell.date"
            type="button"
            :class="`flex min-h-[104px] flex-col gap-1 border-r border-b border-themed p-1.5 text-left transition last:border-r-0 ${
              cell.date === selected ? 'bg-brand-50 dark:bg-brand-500/10' : 'hover:bg-gray-50 dark:hover:bg-white/5'
            } ${cell.inMonth ? '' : 'opacity-45'}`"
            @click="$emit('select', cell.date)"
          >
            <span
              :class="`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                cell.isToday ? 'bg-brand-500 text-white' : cell.isPast ? 'text-muted' : 'text-heading'
              }`"
            >
              {{ cell.day }}
            </span>

            <span class="flex min-w-0 flex-col gap-1">
              <span
                v-for="b in cell.bookings.slice(0, 3)"
                :key="b.id"
                :class="`flex min-w-0 items-center gap-1 rounded px-1 py-0.5 text-[10px] leading-tight ${BOOKING_STATUS_CHIP[b.status]}`"
                :title="`${areaOf(b.areaId)?.name ?? ''} ${codeOf(b.unitId)} ${b.startHour}-${b.endHour}`"
              >
                <IconBase :name="AREA_ICON[areaOf(b.areaId)?.slug ?? ''] ?? 'calendar'" :size="10" />
                <span class="truncate">{{ b.startHour }}-{{ b.endHour }} {{ codeOf(b.unitId) }}</span>
              </span>
              <span v-if="cell.bookings.length > 3" class="px-1 text-[10px] text-muted">
                +{{ cell.bookings.length - 3 }}
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>

    <div class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-themed px-4 py-3">
      <span class="text-xs font-medium text-muted">{{ t('bookings.legendTitle') }}</span>
      <span v-for="status in LEGEND" :key="status" class="flex items-center gap-1.5 text-xs text-muted">
        <span :class="`h-3 w-3 rounded ${BOOKING_STATUS_CHIP[status].split(' ')[0]}`" />
        {{ t(`bookingStatus.${status}`) }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { AREA_ICON, BOOKING_STATUS_CHIP } from '@/lib/condo'
import IconBase from '@/components/ui/IconBase.vue'
import type { CalendarCell } from '@/data/query'
import type { CommonArea, Unit } from '@/data/types'

/**
 * Grade do mês. No celular a grade rola dentro do próprio contêiner em vez
 * de esticar a página — sete colunas de 44px não cabem em 360px de tela.
 */
const props = defineProps<{
  cells: CalendarCell[]
  areas: CommonArea[]
  units: Unit[]
  selected: string
}>()

defineEmits<{ select: [date: string] }>()

const WEEKDAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
const LEGEND = ['aprovada', 'solicitada', 'recusada', 'cancelada'] as const

const { t, locale } = useI18n()

const weekdays = computed(() => {
  const loc = locale.value === 'pt-BR' ? 'pt-BR' : locale.value === 'es' ? 'es-ES' : 'en-US'
  const weekdayFmt = new Intl.DateTimeFormat(loc, { weekday: 'short' })
  return WEEKDAY_KEYS.map((_, i) => weekdayFmt.format(new Date(2024, 8, 1 + i)))
})

function areaOf(id: number) {
  return props.areas.find((a) => a.id === id)
}
function codeOf(id: number) {
  return props.units.find((u) => u.id === id)?.code ?? '—'
}
</script>
