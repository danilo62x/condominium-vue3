<template>
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
    <header class="max-w-2xl">
      <h1 class="text-title-sm font-bold text-heading sm:text-title-md">{{ t('areas.title') }}</h1>
      <p class="mt-3 text-sm text-muted sm:text-base">{{ t('areas.subtitle') }}</p>
    </header>

    <div class="mt-10 space-y-8">
      <article
        v-for="area in condo.areas"
        :key="area.id"
        class="surface-card overflow-hidden rounded-2xl border shadow-theme-sm lg:flex"
      >
        <div class="lg:w-2/5">
          <img
            :src="cdImage(area.seeds[0], 900, 640)"
            :alt="t(`areas.items.${area.slug}.name`)"
            loading="lazy"
            class="h-56 w-full object-cover lg:h-full"
          />
        </div>

        <div class="flex-1 p-6">
          <div class="flex flex-wrap items-center gap-3">
            <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase :name="AREA_ICON[area.slug] ?? 'calendar'" :size="20" />
            </span>
            <h2 class="text-lg font-semibold text-heading">{{ t(`areas.items.${area.slug}.name`) }}</h2>
            <span class="ml-auto rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-heading dark:bg-gray-800">
              {{ area.feeAmount > 0 ? formatCurrency(area.feeAmount, locale) : t('areas.free') }}
            </span>
          </div>

          <p class="mt-3 text-sm text-muted">{{ t(`areas.items.${area.slug}.desc`) }}</p>

          <dl class="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div
              v-for="item in [
                { label: t('settings.areaCapacity'), value: t('areas.capacity', { count: area.capacity }, area.capacity) },
                { label: t('areas.fee'), value: area.feeAmount > 0 ? formatCurrency(area.feeAmount, locale) : t('areas.free') },
                { label: t('settings.areaMinHours'), value: t('areas.minHours', { count: area.minHours }, area.minHours) },
                { label: t('settings.areaMaxPerMonth'), value: t('areas.maxPerMonth', { count: area.maxPerMonth }, area.maxPerMonth) },
              ]"
              :key="item.label"
              class="min-w-0 rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60"
            >
              <dt class="text-xs text-muted">{{ item.label }}</dt>
              <dd class="mt-1 text-xs font-medium text-heading">{{ item.value }}</dd>
            </div>
          </dl>

          <div class="mt-5">
            <h3 class="text-xs font-semibold tracking-wider text-muted uppercase">{{ t('areas.rulesTitle') }}</h3>
            <ul class="mt-2 grid gap-1.5 sm:grid-cols-2">
              <li v-for="rule in area.rules" :key="rule" class="flex items-start gap-2 text-xs text-body">
                <IconBase name="check" :size="13" class-name="mt-0.5 shrink-0 text-success-500" />
                {{ t(`areas.rules.${rule}`) }}
              </li>
            </ul>
            <p class="mt-2 text-xs text-muted">
              {{ t('areas.openHours', { open: area.openHour, close: area.closeHour }) }}
            </p>
          </div>

          <div class="mt-5">
            <h3 class="text-xs font-semibold tracking-wider text-muted uppercase">{{ t('areas.availabilityTitle') }}</h3>
            <div class="mt-2 -mx-1 overflow-x-auto pb-1">
              <div class="flex min-w-max gap-2 px-1">
                <span
                  v-for="day in days"
                  :key="day.date"
                  :class="`flex w-16 shrink-0 flex-col items-center rounded-xl border px-2 py-2 text-center ${
                    busy(area.id).has(day.date)
                      ? 'border-warning-200 bg-warning-50 dark:border-warning-500/30 dark:bg-warning-500/10'
                      : 'border-success-200 bg-success-50 dark:border-success-500/30 dark:bg-success-500/10'
                  }`"
                >
                  <span class="text-sm font-semibold text-heading">{{ day.label }}</span>
                  <span
                    :class="`mt-0.5 text-[10px] font-medium ${
                      busy(area.id).has(day.date) ? 'text-warning-700 dark:text-warning-500' : 'text-success-700 dark:text-success-500'
                    }`"
                  >
                    {{ busy(area.id).has(day.date) ? t('areas.availabilityBusy') : t('areas.availabilityFree') }}
                  </span>
                </span>
              </div>
            </div>
          </div>

          <RouterLink
            to="/contato"
            class="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-5 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <IconBase name="calendar" :size="16" />
            {{ t('areas.bookCta') }}
          </RouterLink>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { blockingBookings } from '@/data/query'
import { NOW, isoDate } from '@/lib/clock'
import { formatCurrency } from '@/lib/format'
import { AREA_ICON } from '@/lib/condo'
import { cdImage } from '@/data/mock'
import IconBase from '@/components/ui/IconBase.vue'

/** Sete dias a partir de hoje, resolvidos numa passada só. */
function nextDays(count: number): { date: string; label: number }[] {
  const out: { date: string; label: number }[] = []
  for (let i = 0; i < count; i++) {
    const d = new Date(NOW)
    d.setDate(d.getDate() + i)
    out.push({ date: isoDate(d), label: d.getDate() })
  }
  return out
}

const { t, locale } = useI18n()
usePageTitle(() => t('areas.title'))

const condo = useCondoStore()

const days = nextDays(7)
const active = computed(() => blockingBookings(condo.bookings))

function busy(areaId: number): Set<string> {
  return new Set(active.value.filter((b) => b.areaId === areaId).map((b) => b.date))
}
</script>
