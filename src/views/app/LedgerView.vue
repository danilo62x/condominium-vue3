<template>
  <div>
    <PageHeader :title="t('ledger.title')" :subtitle="t('ledger.subtitle')">
      <template #action>
        <div class="flex flex-wrap items-center gap-3">
          <FilterSelect :value="filters.competence" :label="t('ledger.competence')" @update:value="filters.setCompetence($event)">
            <option v-for="c in COMPETENCES" :key="c" :value="c">{{ competenceMonth(c, locale) }}</option>
          </FilterSelect>
          <button
            type="button"
            class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
            @click="ui.notifySuccess(t('ledger.downloaded', { competence: competenceMonth(filters.competence, locale) }))"
          >
            <IconBase name="download" :size="16" />
            {{ t('ledger.downloadCta') }}
          </button>
        </div>
      </template>
    </PageHeader>

    <p
      v-if="inProgress"
      class="mb-5 flex items-start gap-2 rounded-xl border border-warning-200 bg-warning-25 px-4 py-3 text-sm text-warning-700 dark:border-warning-500/30 dark:bg-warning-500/10 dark:text-warning-500"
    >
      <IconBase name="info" :size="16" class-name="mt-0.5 shrink-0" />
      <span>
        {{ t('ledger.inProgress') }} {{ t('dues.count', { count: openDues }, openDues) }} ·
        {{ money(arrears.open + arrears.overdue + arrears.agreement) }}
      </span>
    </p>

    <div v-if="!hasEntries" class="surface-card rounded-2xl border">
      <EmptyState icon="pie-chart" :title="t('ledger.empty')" :description="t('ledger.emptyDesc')" />
    </div>

    <template v-else>
      <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard :title="t('ledger.revenue')" :value="money(summary.revenue)" icon="trending-up" accent="success" />
        <KpiCard :title="t('ledger.expense')" :value="money(summary.expense)" icon="trending-down" accent="error" />
        <KpiCard
          :title="t('ledger.balance')"
          :value="money(summary.balance)"
          :hint="t('ledger.balanceHint')"
          icon="wallet"
          :accent="summary.balance >= 0 ? 'success' : 'error'"
        />
        <KpiCard
          :title="t('ledger.variance')"
          :value="money(summary.variance)"
          :hint="t('ledger.varianceHint')"
          icon="percent"
          :accent="summary.variance >= 0 ? 'brand' : 'warning'"
        />
      </div>

      <div class="mt-5 grid gap-5 xl:grid-cols-3">
        <div class="space-y-5 xl:col-span-2">
          <LedgerTable :title="t('ledger.revenueTitle')" :rows="revenueRows" kind="receita" />
          <LedgerTable :title="t('ledger.expenseTitle')" :rows="expenseRows" kind="despesa" />
        </div>

        <div class="space-y-5">
          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <h2 class="text-base font-semibold text-heading">{{ t('ledger.chartTitle') }}</h2>
            <p class="mt-0.5 text-sm text-muted">{{ t('ledger.chartSubtitle') }}</p>
            <div class="mt-4">
              <ApexChart type="donut" :series="expenseRows.map((r) => r.amount)" :options="donutOptions" :height="340" />
            </div>
          </div>

          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <h2 class="text-base font-semibold text-heading">{{ t('ledger.statementTitle') }}</h2>
            <p class="mt-0.5 text-sm text-muted">{{ t('ledger.statementSubtitle', { competence: competenceMonth(filters.competence, locale) }) }}</p>
            <dl class="mt-4 divide-y divide-themed">
              <div
                v-for="row in [
                  { label: t('ledger.revenue'), value: summary.revenue, planned: summary.plannedRevenue, strong: false },
                  { label: t('ledger.expense'), value: -summary.expense, planned: -summary.plannedExpense, strong: false },
                  { label: t('ledger.balance'), value: summary.balance, planned: summary.plannedBalance, strong: true },
                ]"
                :key="row.label"
                class="flex items-center justify-between gap-3 py-3"
              >
                <dt :class="`text-sm ${row.strong ? 'font-semibold text-heading' : 'text-body'}`">{{ row.label }}</dt>
                <dd class="text-right">
                  <span :class="`block font-mono text-sm ${row.strong ? 'font-bold text-heading' : 'font-medium text-heading'}`">{{ money(row.value) }}</span>
                  <span class="block text-[11px] text-muted">{{ t('ledger.planned') }}: {{ money(row.planned) }}</span>
                </dd>
              </div>
            </dl>
            <p class="mt-3 text-xs text-muted">
              {{ t('dues.delinquency') }}: <span class="font-medium text-heading">{{ arrears.rate.toFixed(1) }}%</span>
            </p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { useFiltersStore } from '@/stores/filters'
import { useUiStore } from '@/stores/ui'
import { COMPETENCES, CURRENT_COMPETENCE } from '@/data/mock'
import { delinquency, dueStatus, duesOfCompetence, ledgerRows, ledgerSummary } from '@/data/query'
import { NOW } from '@/lib/clock'
import { formatCurrency } from '@/lib/format'
import { competenceMonth } from '@/lib/condo'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import ApexChart from '@/components/ui/ApexChart.vue'
import KpiCard from '@/components/cd/KpiCard.vue'
import LedgerTable from '@/components/cd/LedgerTable.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('ledger.title'))

const condo = useCondoStore()
const filters = useFiltersStore()
const ui = useUiStore()

const money = (v: number) => formatCurrency(v, locale.value)

const summary = computed(() => ledgerSummary(condo.entries, filters.competence))
const revenueRows = computed(() => ledgerRows(condo.entries, filters.competence, 'receita'))
const expenseRows = computed(() => ledgerRows(condo.entries, filters.competence, 'despesa'))
const arrears = computed(() => delinquency(condo.dues, { competence: filters.competence }, NOW))

const openDues = computed(() => duesOfCompetence(condo.dues, filters.competence).filter((d) => dueStatus(d, NOW) !== 'paga').length)

const donutOptions = computed(() => ({
  labels: expenseRows.value.map((r) => t(`ledger.categories.${r.category}`)),
  legend: { position: 'bottom' as const },
  dataLabels: { enabled: false },
  tooltip: { y: { formatter: (v: number) => money(v) } },
  colors: ['#465fff', '#12b76a', '#f79009', '#f04438', '#0ba5ec', '#7592ff', '#32d583', '#fdb022', '#f97066', '#9cb9ff', '#6ce9a6', '#fec84b'],
  plotOptions: { pie: { donut: { size: '62%' } } },
}))

const hasEntries = computed(() => revenueRows.value.length > 0 || expenseRows.value.length > 0)
const inProgress = computed(() => filters.competence === CURRENT_COMPETENCE)
</script>
