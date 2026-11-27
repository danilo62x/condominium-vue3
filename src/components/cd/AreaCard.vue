<template>
  <article class="surface-card flex h-full flex-col overflow-hidden rounded-2xl border shadow-theme-sm transition hover:shadow-theme-md">
    <div class="relative h-44 overflow-hidden">
      <img
        :src="cdImage(area.seeds[0], 800, 480)"
        :alt="t(`areas.items.${area.slug}.name`)"
        loading="lazy"
        class="h-full w-full object-cover"
      />
      <span class="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-xs font-medium text-gray-900 backdrop-blur dark:bg-gray-900/80 dark:text-gray-100">
        <IconBase :name="AREA_ICON[area.slug] ?? 'calendar'" :size="13" />
        {{ area.feeAmount > 0 ? formatCurrency(area.feeAmount, locale) : t('areas.free') }}
      </span>
    </div>

    <div class="flex flex-1 flex-col p-5">
      <h3 class="text-base font-semibold text-heading">{{ t(`areas.items.${area.slug}.name`) }}</h3>
      <p class="mt-1.5 text-sm text-muted">{{ t(`areas.items.${area.slug}.desc`) }}</p>

      <dl class="mt-4 grid grid-cols-2 gap-3 text-xs">
        <div>
          <dt class="text-muted">{{ t('settings.areaCapacity') }}</dt>
          <dd class="mt-0.5 font-medium text-heading">{{ t('areas.capacity', { count: area.capacity }, area.capacity) }}</dd>
        </div>
        <div>
          <dt class="text-muted">{{ t('settings.areaHours') }}</dt>
          <dd class="mt-0.5 font-medium text-heading">
            {{ t('areas.openHours', { open: area.openHour, close: area.closeHour }) }}
          </dd>
        </div>
      </dl>

      <ul class="mt-4 space-y-1.5 text-xs text-muted">
        <li class="flex items-start gap-2">
          <IconBase name="clock" :size="13" class-name="mt-0.5 shrink-0 text-brand-500" />
          {{ t('areas.minHours', { count: area.minHours }, area.minHours) }}
        </li>
        <li class="flex items-start gap-2">
          <IconBase name="calendar" :size="13" class-name="mt-0.5 shrink-0 text-brand-500" />
          {{ t('areas.maxPerMonth', { count: area.maxPerMonth }, area.maxPerMonth) }}
        </li>
        <li v-for="rule in rules" :key="rule" class="flex items-start gap-2">
          <IconBase name="check" :size="13" class-name="mt-0.5 shrink-0 text-success-500" />
          {{ t(`areas.rules.${rule}`) }}
        </li>
      </ul>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { cdImage } from '@/data/mock'
import { formatCurrency } from '@/lib/format'
import { AREA_ICON } from '@/lib/condo'
import type { CommonArea } from '@/data/types'

/** Cartão de área comum — capacidade, taxa e regra de uso. */
const props = withDefaults(
  defineProps<{
    area: CommonArea
    /** Mostra a lista completa de regras, e não só as duas primeiras. */
    full?: boolean
  }>(),
  { full: false }
)

const { t, locale } = useI18n()
const rules = computed(() => (props.full ? props.area.rules : props.area.rules.slice(0, 2)))
</script>
