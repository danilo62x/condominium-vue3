<template>
  <div>
    <PageHeader :title="t('bookings.title')" :subtitle="t('bookings.subtitle')">
      <template #action>
        <button
          type="button"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="formOpen = true"
        >
          <IconBase name="plus" :size="16" />
          {{ t('bookings.newCta') }}
        </button>
      </template>
    </PageHeader>

    <div class="surface-card mb-5 flex flex-col gap-3 rounded-xl border p-4 lg:flex-row lg:items-center">
      <label class="flex items-center gap-2 text-sm text-muted">
        <span class="whitespace-nowrap">{{ t('bookings.filterArea') }}</span>
        <select
          :value="String(filters.areaId)"
          class="focus-ring rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body"
          @change="filters.setAreaId(($event.target as HTMLSelectElement).value === 'todas' ? 'todas' : Number(($event.target as HTMLSelectElement).value))"
        >
          <option value="todas">{{ t('bookings.allAreas') }}</option>
          <option v-for="a in condo.areas" :key="a.id" :value="a.id">{{ t(`areas.items.${a.slug}.name`) }}</option>
        </select>
      </label>

      <div class="flex items-center gap-2 lg:ml-auto">
        <button
          type="button"
          :aria-label="t('bookings.monthPrev')"
          class="focus-ring flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-heading"
          @click="month = shiftCompetence(month, -1)"
        >
          <IconBase name="chevron-left" :size="16" />
        </button>
        <span class="min-w-[120px] text-center text-sm font-medium text-heading first-letter:uppercase">
          {{ competenceMonth(month, locale) }}
        </span>
        <button
          type="button"
          :aria-label="t('bookings.monthNext')"
          class="focus-ring flex h-10 w-10 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-heading"
          @click="month = shiftCompetence(month, 1)"
        >
          <IconBase name="chevron-right" :size="16" />
        </button>
      </div>
    </div>

    <div class="grid gap-5 xl:grid-cols-3">
      <div class="xl:col-span-2">
        <div v-if="monthBookings === 0" class="surface-card rounded-2xl border">
          <EmptyState icon="calendar" :title="t('bookings.empty')" :description="t('bookings.emptyDesc')">
            <template #action>
              <button
                type="button"
                class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
                @click="filters.setAreaId('todas'); month = competenceOf(0)"
              >
                {{ t('common.clearFilters') }}
              </button>
            </template>
          </EmptyState>
        </div>
        <BookingCalendar v-else :cells="cells" :areas="condo.areas" :units="condo.units" :selected="selected" @select="selected = $event" />
      </div>

      <div class="space-y-5">
        <section class="surface-card rounded-2xl border shadow-theme-sm">
          <header class="border-b border-themed px-5 py-4">
            <h2 class="text-base font-semibold text-heading">{{ t('bookings.dayTitle', { date: formatDate(selected, locale) }) }}</h2>
          </header>

          <EmptyState v-if="dayBookings.length === 0" icon="calendar" :title="t('bookings.dayEmpty')" :description="t('bookings.dayEmptyDesc')" />
          <ul v-else class="divide-y divide-themed">
            <li v-for="booking in dayBookings" :key="booking.id" class="px-5 py-4">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="flex items-center gap-2 text-sm font-medium text-heading">
                    <IconBase :name="AREA_ICON[areaById(condo.areas, booking.areaId)?.slug ?? ''] ?? 'calendar'" :size="15" class-name="text-brand-500" />
                    {{ areaById(condo.areas, booking.areaId) ? t(`areas.items.${areaById(condo.areas, booking.areaId)!.slug}.name`) : '—' }}
                  </p>
                  <p class="mt-1 text-xs text-muted">
                    {{ t('bookings.hours', { start: booking.startHour, end: booking.endHour }) }} ·
                    {{ t('bookings.duration', { count: booking.endHour - booking.startHour }, booking.endHour - booking.startHour) }}
                  </p>
                  <p v-if="booking.note" class="mt-0.5 text-xs text-muted">
                    <SeededText :text="booking.note" scope="bookings.notes" fallback="" />
                  </p>
                </div>
                <BookingPill :status="booking.status" />
              </div>

              <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
                <UnitTag :unit="unitById(condo.units, booking.unitId)" link />
                <span class="font-mono text-sm text-heading">{{ booking.fee > 0 ? money(booking.fee) : t('bookings.free') }}</span>
              </div>

              <div v-if="booking.status === 'solicitada' || booking.status === 'aprovada'" class="mt-3 flex flex-wrap gap-2">
                <template v-if="booking.status === 'solicitada'">
                  <button
                    type="button"
                    class="focus-ring inline-flex items-center gap-1.5 rounded-lg bg-success-500 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-success-600"
                    @click="onApprove(booking.id)"
                  >
                    <IconBase name="check" :size="13" />
                    {{ t('bookings.approve') }}
                  </button>
                  <button
                    type="button"
                    class="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
                    @click="condo.rejectBooking(booking.id); ui.notifySuccess(t('bookings.rejected'))"
                  >
                    <IconBase name="x" :size="13" />
                    {{ t('bookings.reject') }}
                  </button>
                </template>
                <button
                  type="button"
                  class="focus-ring inline-flex items-center gap-1.5 rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-error-600 transition hover:bg-error-50 dark:hover:bg-error-500/10"
                  @click="condo.cancelBooking(booking.id); ui.notifySuccess(t('bookings.cancelled'))"
                >
                  <IconBase name="trash" :size="13" />
                  {{ t('bookings.cancel') }}
                </button>
              </div>
            </li>
          </ul>
        </section>

        <section class="surface-card rounded-2xl border shadow-theme-sm">
          <header class="border-b border-themed px-5 py-4">
            <h2 class="text-base font-semibold text-heading">{{ t('bookings.weekTitle') }}</h2>
          </header>
          <p v-if="week.length === 0" class="px-5 py-6 text-sm text-muted">{{ t('bookings.weekEmpty') }}</p>
          <ul v-else class="divide-y divide-themed">
            <li v-for="booking in week.slice(0, 8)" :key="booking.id" class="flex items-center justify-between gap-3 px-5 py-2.5">
              <span class="min-w-0">
                <span class="block truncate text-sm text-body">
                  {{ areaById(condo.areas, booking.areaId) ? t(`areas.items.${areaById(condo.areas, booking.areaId)!.slug}.name`) : '—' }}
                </span>
                <span class="block text-xs text-muted">
                  {{ formatDate(booking.date, locale) }} · {{ t('bookings.hours', { start: booking.startHour, end: booking.endHour }) }}
                </span>
              </span>
              <span class="shrink-0 text-xs font-medium text-heading">{{ unitById(condo.units, booking.unitId)?.code }}</span>
            </li>
          </ul>
        </section>
      </div>
    </div>

    <!-- ---------------- Nova reserva ---------------- -->
    <ModalBase :open="formOpen" :title="t('bookings.newTitle')" :subtitle="t('bookings.newSubtitle')" size="lg" @close="formOpen = false">
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="space-y-1.5">
          <span class="block text-sm font-medium text-heading">{{ t('bookings.area') }}</span>
          <select v-model.number="draft.areaId" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body">
            <option v-for="a in condo.areas" :key="a.id" :value="a.id">{{ t(`areas.items.${a.slug}.name`) }}</option>
          </select>
        </label>

        <label class="space-y-1.5">
          <span class="block text-sm font-medium text-heading">{{ t('bookings.unit') }}</span>
          <select v-model.number="draft.unitId" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body">
            <option v-for="u in sortedUnits" :key="u.id" :value="u.id">{{ u.code }}</option>
          </select>
        </label>

        <label class="space-y-1.5">
          <span class="block text-sm font-medium text-heading">{{ t('bookings.date') }}</span>
          <input v-model="draft.date" type="date" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
        </label>

        <div class="grid grid-cols-2 gap-3">
          <label class="space-y-1.5">
            <span class="block text-sm font-medium text-heading">{{ t('bookings.start') }}</span>
            <select v-model.number="draft.startHour" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body">
              <option v-for="h in hours" :key="h" :value="h">{{ String(h).padStart(2, '0') }}{{ t('common.hoursShort') }}</option>
            </select>
          </label>
          <label class="space-y-1.5">
            <span class="block text-sm font-medium text-heading">{{ t('bookings.end') }}</span>
            <select v-model.number="draft.endHour" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body">
              <option v-for="h in hours" :key="h" :value="h">{{ String(h).padStart(2, '0') }}{{ t('common.hoursShort') }}</option>
            </select>
          </label>
        </div>

        <label class="space-y-1.5 sm:col-span-2">
          <span class="block text-sm font-medium text-heading">{{ t('bookings.note') }}</span>
          <input
            v-model="draft.note"
            :placeholder="t('bookings.notePlaceholder')"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
          />
        </label>
      </div>

      <div v-if="draftArea" class="mt-5 rounded-xl border border-themed p-4">
        <h4 class="text-xs font-semibold tracking-wider text-muted uppercase">{{ t('bookings.ruleTitle') }}</h4>
        <ul class="mt-2 space-y-1 text-xs text-muted">
          <li>{{ t('areas.openHours', { open: draftArea.openHour, close: draftArea.closeHour }) }}</li>
          <li>{{ t('areas.minHours', { count: draftArea.minHours }, draftArea.minHours) }}</li>
          <li>{{ t('areas.maxPerMonth', { count: draftArea.maxPerMonth }, draftArea.maxPerMonth) }}</li>
          <li>{{ t('bookings.usedThisMonth', { count: usedInMonth }, usedInMonth) }}</li>
          <li>{{ t('bookings.fee') }}: {{ draftArea.feeAmount > 0 ? money(draftArea.feeAmount) : t('bookings.free') }}</li>
        </ul>
      </div>

      <div
        :class="`mt-4 flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs ${
          check.ok ? 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500' : 'bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-500'
        }`"
      >
        <IconBase :name="check.ok ? 'check-circle' : 'alert-triangle'" :size="15" class-name="mt-0.5 shrink-0" />
        <span>
          {{
            check.ok
              ? t('bookings.duration', { count: Math.max(0, draft.endHour - draft.startHour) }, Math.max(0, draft.endHour - draft.startHour))
              : issueText(check.issue, check.params)
          }}
        </span>
      </div>

      <template #footer="{ close }">
        <button
          type="button"
          class="focus-ring rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="close"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          :disabled="!check.ok"
          class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
          @click="submitDraft"
        >
          {{ t('bookings.submit') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { useFiltersStore } from '@/stores/filters'
import { useUiStore } from '@/stores/ui'
import { areaById, bookingCalendar, bookingsInMonth, bookingsOfDate, checkBooking, sortUnits, unitById, upcomingBookings } from '@/data/query'
import { NOW, competenceOf, isoDate, startOfDay } from '@/lib/clock'
import { formatCurrency, formatDate } from '@/lib/format'
import { AREA_ICON, competenceMonth } from '@/lib/condo'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import BookingCalendar from '@/components/cd/BookingCalendar.vue'
import BookingPill from '@/components/cd/BookingPill.vue'
import UnitTag from '@/components/cd/UnitTag.vue'
import SeededText from '@/components/cd/SeededText.vue'

function shiftCompetence(competence: string, months: number): string {
  const [y, m] = competence.split('-').map(Number)
  const d = new Date(y, m - 1 + months, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

const { t, locale } = useI18n()
usePageTitle(() => t('bookings.title'))

const condo = useCondoStore()
const filters = useFiltersStore()
const ui = useUiStore()

const month = ref(competenceOf(0))
const selected = ref(isoDate(startOfDay(NOW)))
const formOpen = ref(false)

const sortedUnits = computed(() => sortUnits(condo.units))

const draft = reactive({
  areaId: 1,
  unitId: sortedUnits.value[0]?.id ?? 1,
  date: isoDate(startOfDay(NOW)),
  startHour: 18,
  endHour: 22,
  note: '',
})

const money = (v: number) => formatCurrency(v, locale.value)

function issueText(issue: string | undefined, params?: Record<string, string | number>) {
  if (!issue) return ''
  const p = params ?? {}
  return 'count' in p ? t(`bookings.issues.${issue}`, p, Number(p.count)) : t(`bookings.issues.${issue}`, p)
}

const cells = computed(() => bookingCalendar(condo.bookings, month.value, filters.areaId, NOW))
// Quantas reservas o recorte atual devolve: a área filtrada pode zerar o
// mês inteiro, e aí o calendário vazio não explica nada sozinho.
const monthBookings = computed(() => cells.value.filter((c) => c.inMonth).reduce((sum, c) => sum + c.bookings.length, 0))

const dayBookings = computed(() => {
  const list = bookingsOfDate(condo.bookings, selected.value)
  return filters.areaId === 'todas' ? list : list.filter((b) => b.areaId === filters.areaId)
})

const week = computed(() => upcomingBookings(condo.bookings, 7, NOW))

const draftArea = computed(() => areaById(condo.areas, draft.areaId))
// A conferência roda a cada tecla: a mensagem de conflito aparece antes de o
// síndico apertar o botão, e diz com qual reserva bate.
const check = computed(() => checkBooking(draft, draftArea.value, condo.bookings, condo.units, NOW))
const usedInMonth = computed(() => bookingsInMonth(condo.bookings, draft.unitId, draft.areaId, draft.date).length)

function submitDraft() {
  const result = condo.requestBooking(draft)
  if (!result.ok) {
    ui.notifyError(issueText(result.issue, result.params))
    return
  }
  const unit = unitById(condo.units, draft.unitId)
  ui.notifySuccess(t('bookings.created', { code: unit?.code ?? '' }))
  formOpen.value = false
  selected.value = draft.date
  month.value = draft.date.slice(0, 7)
}

function onApprove(id: number) {
  const result = condo.approveBooking(id)
  if (!result.ok) ui.notifyError(issueText(result.issue, result.params))
  else ui.notifySuccess(t('bookings.approved'))
}

const hours = Array.from({ length: 17 }, (_, i) => i + 7)
</script>
