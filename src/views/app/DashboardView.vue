<template>
  <div>
    <PageHeader
      :title="t('dashboard.title')"
      :subtitle="t('dashboard.subtitle', { competence: competenceMonth(filters.competence, locale) })"
    />

    <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        :title="t('dashboard.kpiDelinquency')"
        :value="`${arrears.rate.toFixed(1)}%`"
        :hint="t('dashboard.kpiDelinquencyHint', { competence: competenceMonth(filters.competence, locale) })"
        icon="percent"
        :accent="arrears.rate > 5 ? 'error' : 'success'"
      />
      <KpiCard
        :title="t('dashboard.kpiBalance', { competence: competenceMonth(CLOSED_COMPETENCE, locale) })"
        :value="money(closedBalance.balance)"
        :hint="t('dashboard.kpiBalanceHint')"
        icon="wallet"
        :accent="closedBalance.balance >= 0 ? 'success' : 'error'"
      />
      <KpiCard
        :title="t('dashboard.kpiBookings')"
        :value="week.length"
        :hint="t('dashboard.kpiBookingsHint')"
        icon="calendar"
        accent="brand"
      />
      <KpiCard
        :title="t('dashboard.kpiTickets')"
        :value="open.length"
        :hint="t('dashboard.kpiTicketsHint', { count: late.length }, late.length)"
        icon="wrench"
        :accent="late.length > 0 ? 'warning' : 'info'"
      />
    </div>

    <div class="mt-5 grid gap-5 xl:grid-cols-3">
      <div class="surface-card rounded-2xl border p-5 shadow-theme-sm xl:col-span-2">
        <div class="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 class="text-base font-semibold text-heading">{{ t('dashboard.chartTitle') }}</h2>
            <p class="mt-0.5 text-sm text-muted">{{ t('dashboard.chartSubtitle') }}</p>
          </div>
          <RouterLink to="/app/prestacao" class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400">
            {{ t('appNav.ledger') }}
            <IconBase name="arrow-right" :size="15" />
          </RouterLink>
        </div>
        <div class="mt-4">
          <ApexChart type="bar" :series="chartSeries" :options="chartOptions" :height="320" />
        </div>
      </div>

      <div class="space-y-5">
        <FractionBar :percent="percent" :closed="closed" :units="condo.units.length" />

        <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <h2 class="text-base font-semibold text-heading">{{ t('dashboard.overdueTitle') }}</h2>
          <p v-if="overdue.length === 0" class="mt-3 text-sm text-muted">{{ t('dashboard.overdueEmpty') }}</p>
          <ul v-else class="mt-3 divide-y divide-themed">
            <li v-for="due in overdue" :key="due.id" class="flex items-center justify-between gap-3 py-2.5">
              <UnitTag :unit="unitById(condo.units, due.unitId)" link />
              <span class="text-right">
                <span class="block font-mono text-sm font-medium text-error-500">{{ money(due.total) }}</span>
                <span class="block text-xs text-muted">{{ formatDate(due.dueAt, locale) }}</span>
              </span>
            </li>
          </ul>
          <RouterLink to="/app/cotas" class="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400">
            {{ t('dashboard.seeDues') }}
            <IconBase name="arrow-right" :size="15" />
          </RouterLink>
        </div>
      </div>
    </div>

    <div class="mt-5 grid gap-5 lg:grid-cols-2">
      <section class="surface-card rounded-2xl border shadow-theme-sm">
        <header class="flex flex-col gap-1 border-b border-themed px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 class="text-base font-semibold text-heading">{{ t('dashboard.dueSoonTitle') }}</h2>
            <p class="mt-0.5 text-sm text-muted">{{ t('dashboard.dueSoonSubtitle') }}</p>
          </div>
        </header>

        <EmptyState v-if="soon.length === 0" icon="receipt" :title="t('dashboard.dueSoonEmpty')" :description="t('dashboard.dueSoonEmptyDesc')" />
        <ul v-else class="divide-y divide-themed">
          <li v-for="due in soon" :key="due.id" class="flex items-center justify-between gap-3 px-5 py-3">
            <UnitTag :unit="unitById(condo.units, due.unitId)" detailed link />
            <div class="flex shrink-0 items-center gap-3">
              <span class="text-right">
                <span class="block font-mono text-sm font-medium text-heading">{{ money(due.total) }}</span>
                <span class="block text-xs text-muted">{{ formatDate(due.dueAt, locale) }}</span>
              </span>
              <DuePill :status="dueStatus(due, NOW)" />
            </div>
          </li>
        </ul>
      </section>

      <section class="surface-card rounded-2xl border shadow-theme-sm">
        <header class="flex flex-col gap-1 border-b border-themed px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 class="text-base font-semibold text-heading">{{ t('dashboard.ticketsTitle') }}</h2>
            <p class="mt-0.5 text-sm text-muted">{{ t('dashboard.ticketsSubtitle') }}</p>
          </div>
          <RouterLink to="/app/ocorrencias" class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 dark:text-brand-400">
            {{ t('dashboard.seeTickets') }}
            <IconBase name="arrow-right" :size="15" />
          </RouterLink>
        </header>

        <EmptyState v-if="latestTickets.length === 0" icon="wrench" :title="t('dashboard.ticketsEmpty')" :description="t('dashboard.ticketsEmptyDesc')" />
        <ul v-else class="divide-y divide-themed">
          <li v-for="ticket in latestTickets" :key="ticket.id" class="px-5 py-3">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="truncate text-sm font-medium text-heading">{{ ticket.title }}</p>
                <p class="mt-0.5 text-xs text-muted">
                  {{ unitById(condo.units, ticket.unitId)?.code }} ·
                  {{ t(`ticketKind.${ticket.kind}`) }}
                </p>
              </div>
              <div class="flex shrink-0 flex-col items-end gap-1.5">
                <TicketPill :status="ticket.status" />
                <PriorityPill :priority="ticket.priority" />
              </div>
            </div>
            <p :class="`mt-1.5 text-xs ${ticketLateDays(ticket, NOW) > 0 ? 'text-error-500' : 'text-muted'}`">
              {{
                ticketLateDays(ticket, NOW) > 0
                  ? t('tickets.lateBy', { count: ticketLateDays(ticket, NOW) }, ticketLateDays(ticket, NOW))
                  : t('tickets.dueAt', { date: formatDate(ticket.dueAt, locale) })
              }}
            </p>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { useFiltersStore } from '@/stores/filters'
import { CLOSED_COMPETENCE, COMPETENCES } from '@/data/mock'
import {
  delinquency,
  dueSoon,
  dueStatus,
  fractionSumPercent,
  fractionsClosed,
  isTicketLate,
  ledgerSummary,
  openTickets,
  overdueDues,
  revenueExpenseSeries,
  ticketLateDays,
  unitById,
  upcomingBookings,
} from '@/data/query'
import { NOW } from '@/lib/clock'
import { formatCurrency, formatDate } from '@/lib/format'
import { competenceMonth } from '@/lib/condo'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import KpiCard from '@/components/cd/KpiCard.vue'
import FractionBar from '@/components/cd/FractionBar.vue'
import UnitTag from '@/components/cd/UnitTag.vue'
import DuePill from '@/components/cd/DuePill.vue'
import PriorityPill from '@/components/cd/PriorityPill.vue'
import TicketPill from '@/components/cd/TicketPill.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('dashboard.title'))

const condo = useCondoStore()
const filters = useFiltersStore()

const money = (v: number) => formatCurrency(v, locale.value)

const arrears = computed(() => delinquency(condo.dues, { competence: filters.competence }, NOW))
const closedBalance = computed(() => ledgerSummary(condo.entries, CLOSED_COMPETENCE))
const week = computed(() => upcomingBookings(condo.bookings, 7, NOW))
const open = computed(() => openTickets(condo.tickets))
const late = computed(() => open.value.filter((ticket) => isTicketLate(ticket, NOW)))

const soon = computed(() => dueSoon(condo.dues, 60, NOW).slice(0, 6))
const overdue = computed(() => overdueDues(condo.dues, NOW).slice(0, 6))
const latestTickets = computed(() => [...open.value].sort((a, b) => b.openedAt.localeCompare(a.openedAt)).slice(0, 6))

const series = computed(() => revenueExpenseSeries(condo.entries, COMPETENCES))

const chartOptions = computed(() => ({
  chart: { type: 'bar' as const, stacked: false },
  xaxis: { categories: series.value.labels.map((c) => competenceMonth(c, locale.value)) },
  yaxis: { labels: { formatter: (v: number) => money(v) } },
  plotOptions: { bar: { columnWidth: '45%', borderRadius: 4 } },
  colors: ['#12b76a', '#f04438', '#465fff'],
  legend: { show: true, position: 'top' as const, horizontalAlign: 'right' as const },
  tooltip: { y: { formatter: (v: number) => money(v) } },
}))

const chartSeries = computed(() => [
  { name: t('dashboard.seriesRevenue'), data: series.value.revenue },
  { name: t('dashboard.seriesExpense'), data: series.value.expense },
  { name: t('dashboard.seriesBalance'), data: series.value.balance },
])

const percent = computed(() => fractionSumPercent(condo.units))
const closed = computed(() => fractionsClosed(condo.units))
</script>
