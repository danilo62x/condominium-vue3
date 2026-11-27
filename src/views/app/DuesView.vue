<template>
  <div>
    <PageHeader :title="t('dues.title')" :subtitle="t('dues.subtitle')">
      <template #action>
        <button
          type="button"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="onGenerate"
        >
          <IconBase name="calculator" :size="16" />
          {{ t('dues.generateCta') }}
        </button>
      </template>
    </PageHeader>

    <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard :title="t('dues.issued')" :value="money(arrears.issued)" icon="receipt" accent="brand" />
      <KpiCard :title="t('dues.collected')" :value="money(arrears.paid)" icon="banknote" accent="success" />
      <KpiCard :title="t('dues.overdueValue')" :value="money(arrears.overdue)" icon="alert-triangle" accent="error" />
      <KpiCard
        :title="t('dues.delinquency')"
        :value="`${arrears.rate.toFixed(1)}%`"
        :hint="t('dues.delinquencyHint')"
        icon="percent"
        :accent="arrears.rate > 5 ? 'error' : 'success'"
      />
    </div>

    <div class="mt-5">
      <FilterBar :search="term" :search-placeholder="t('dues.searchPlaceholder')" @update:search="term = $event">
        <FilterSelect :value="filters.competence" :label="t('dues.competence')" @update:value="filters.setCompetence($event)">
          <option v-for="c in COMPETENCES" :key="c" :value="c">{{ competenceMonth(c, locale) }}</option>
        </FilterSelect>
        <FilterSelect :value="filters.block" :label="t('units.filterBlock')" @update:value="filters.setBlock($event)">
          <option value="todos">{{ t('units.allBlocks') }}</option>
          <option v-for="b in blocks" :key="b" :value="b">{{ t('common.block') }} {{ b }}</option>
        </FilterSelect>
        <FilterSelect :value="status" :label="t('dues.filterStatus')" @update:value="status = $event">
          <option value="todas">{{ t('common.allF') }}</option>
          <option v-for="s in DUE_STATUSES" :key="s" :value="s">{{ t(`dueStatus.${s}`) }}</option>
        </FilterSelect>
      </FilterBar>
    </div>

    <div class="grid gap-5 xl:grid-cols-5">
      <div class="xl:col-span-2">
        <ApportionTable
          :apportionment="ap"
          :competence="competenceMonth(filters.competence, locale)"
          :entry-count="expenseCount"
          :reserve-fund-percent="condo.settings.reserveFundPercent"
        />
      </div>

      <div class="xl:col-span-3">
        <div v-if="rows.length === 0" class="surface-card rounded-2xl border">
          <EmptyState icon="receipt" :title="t('dues.empty')" :description="t('dues.emptyDesc')">
            <template #action>
              <button
                type="button"
                class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
                @click="clear"
              >
                {{ t('common.clearFilters') }}
              </button>
            </template>
          </EmptyState>
        </div>

        <div v-else class="surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
          <div class="overflow-x-auto">
            <table class="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr class="border-b border-themed">
                  <th class="px-5 py-3 font-medium text-muted">{{ t('common.unit') }}</th>
                  <th class="px-5 py-3 text-right font-medium text-muted">{{ t('dues.ordinary') }}</th>
                  <th class="px-5 py-3 text-right font-medium text-muted">{{ t('common.total') }}</th>
                  <th class="px-5 py-3 font-medium text-muted">{{ t('dues.dueAt') }}</th>
                  <th class="px-5 py-3 font-medium text-muted">{{ t('common.status') }}</th>
                  <th class="px-5 py-3 text-right font-medium text-muted">{{ t('common.actions') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="due in rows" :key="due.id" class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                  <td class="px-5 py-3"><UnitTag :unit="unitById(condo.units, due.unitId)" link /></td>
                  <td class="px-5 py-3 text-right font-mono text-muted">{{ money(due.ordinary) }}</td>
                  <td class="px-5 py-3 text-right font-mono font-medium text-heading">{{ money(due.total) }}</td>
                  <td class="px-5 py-3 text-muted">{{ formatDate(due.dueAt, locale) }}</td>
                  <td class="px-5 py-3"><DuePill :status="dueStatus(due, NOW)" /></td>
                  <td class="px-5 py-3">
                    <div class="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        :title="t('dues.secondCopy')"
                        class="focus-ring flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-heading"
                        @click="slip = due"
                      >
                        <IconBase name="printer" :size="15" />
                      </button>
                      <button
                        v-if="dueStatus(due, NOW) === 'paga'"
                        type="button"
                        :title="t('dues.reopen')"
                        class="focus-ring flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-heading"
                        @click="onReopen(due)"
                      >
                        <IconBase name="refresh-cw" :size="15" />
                      </button>
                      <template v-else>
                        <button
                          type="button"
                          :title="t('dues.pay')"
                          class="focus-ring flex h-8 w-8 items-center justify-center rounded-lg border border-success-200 text-success-600 transition hover:bg-success-50 dark:border-success-500/30 dark:hover:bg-success-500/10"
                          @click="onPay(due)"
                        >
                          <IconBase name="check" :size="15" />
                        </button>
                        <button
                          type="button"
                          :title="dueStatus(due, NOW) === 'acordo' ? t('dues.agreementOff') : t('dues.agreement')"
                          :class="`focus-ring flex h-8 w-8 items-center justify-center rounded-lg border transition ${
                            dueStatus(due, NOW) === 'acordo'
                              ? 'border-brand-300 text-brand-600 dark:border-brand-500/40 dark:text-brand-400'
                              : 'border-themed text-muted hover:text-heading'
                          }`"
                          @click="onAgreement(due)"
                        >
                          <IconBase name="scale" :size="15" />
                        </button>
                      </template>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-themed px-5 py-3 text-sm text-muted">
            <span>{{ t('dues.count', { count: rows.length }, rows.length) }}</span>
            <span class="font-mono text-heading">{{ money(rows.reduce((sum, d) => sum + d.total, 0)) }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ---------------- Segunda via ---------------- -->
    <ModalBase
      :open="slip !== null"
      :title="t('dues.secondCopyTitle', { code: slipUnit?.code ?? '' })"
      :subtitle="slip ? t('dues.secondCopySubtitle', { competence: competenceMonth(slip.competence, locale), date: formatDate(slip.dueAt, locale) }) : ''"
      size="lg"
      @close="slip = null"
    >
      <div v-if="slip && slipCharge" class="grid gap-6 md:grid-cols-2">
        <div>
          <h4 class="text-sm font-semibold text-heading">{{ t('dues.composition') }}</h4>
          <ul class="mt-3 divide-y divide-themed rounded-xl border border-themed">
            <li class="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
              <span class="text-body">{{ t('dues.ordinary') }}</span>
              <span class="font-mono text-heading">{{ money(slip.ordinary) }}</span>
            </li>
            <li class="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
              <span class="text-body">{{ t('dues.reserveFund') }}</span>
              <span class="font-mono text-heading">{{ money(slip.reserveFund) }}</span>
            </li>
            <li v-for="extra in slip.extras" :key="extra.label" class="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
              <span class="text-body">{{ t(`dues.extrasLabels.${extra.label}`) }}</span>
              <span class="font-mono text-heading">{{ money(extra.amount) }}</span>
            </li>
            <li class="flex items-center justify-between gap-3 bg-gray-50 px-3.5 py-2.5 text-xs dark:bg-gray-800/60">
              <span class="font-semibold text-heading">{{ t('common.total') }}</span>
              <span class="font-mono font-bold text-heading">{{ money(slip.total) }}</span>
            </li>
            <li v-if="slip.paidAt" class="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs">
              <span class="text-body">{{ t('dues.paidAt') }}</span>
              <span class="text-success-600">{{ formatDate(slip.paidAt, locale) }}</span>
            </li>
          </ul>
          <p class="mt-3 text-xs text-muted">{{ t('dues.printHint') }}</p>
        </div>

        <InterestBreakdown :charge="slipCharge" :charged-on-pay="slip.paidAt ? slip.interest : undefined" />
      </div>

      <template #footer="{ close }">
        <button
          type="button"
          class="focus-ring rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="close"
        >
          {{ t('common.close') }}
        </button>
        <button
          v-if="slip && dueStatus(slip, NOW) !== 'paga'"
          type="button"
          class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="onPay(slip); close()"
        >
          {{ t('dues.pay') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { useFiltersStore } from '@/stores/filters'
import { useUiStore } from '@/stores/ui'
import { COMPETENCES } from '@/data/mock'
import { apportion, blocksOf, computeInterest, delinquency, dueStatus, duesOfCompetence, ownerOf, rateableExpense, unitById } from '@/data/query'
import { NOW } from '@/lib/clock'
import { formatCurrency, formatDate } from '@/lib/format'
import { competenceMonth, DUE_STATUSES } from '@/lib/condo'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import KpiCard from '@/components/cd/KpiCard.vue'
import ApportionTable from '@/components/cd/ApportionTable.vue'
import InterestBreakdown from '@/components/cd/InterestBreakdown.vue'
import UnitTag from '@/components/cd/UnitTag.vue'
import DuePill from '@/components/cd/DuePill.vue'
import type { Due } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('dues.title'))

const condo = useCondoStore()
const filters = useFiltersStore()
const ui = useUiStore()

const term = ref('')
const status = ref('todas')
const slip = ref<Due | null>(null)

const money = (v: number) => formatCurrency(v, locale.value)
const blocks = computed(() => blocksOf(condo.units))

const expense = computed(() => rateableExpense(condo.entries, filters.competence))
const expenseCount = computed(() => condo.entries.filter((e) => e.competence === filters.competence && e.kind === 'despesa').length)
const ap = computed(() => apportion(expense.value, condo.units))
const arrears = computed(() => delinquency(condo.dues, { competence: filters.competence }, NOW))

const rows = computed(() => {
  const q = term.value.trim().toLowerCase()
  return duesOfCompetence(condo.dues, filters.competence)
    .filter((due) => {
      const unit = unitById(condo.units, due.unitId)
      if (!unit) return false
      if (filters.block !== 'todos' && unit.block !== filters.block) return false
      if (status.value !== 'todas' && dueStatus(due, NOW) !== status.value) return false
      if (!q) return true
      const owner = ownerOf(unit, condo.people)?.name.toLowerCase() ?? ''
      return unit.code.toLowerCase().includes(q) || owner.includes(q)
    })
    .sort((a, b) => {
      const ua = unitById(condo.units, a.unitId)
      const ub = unitById(condo.units, b.unitId)
      return (ua?.code ?? '').localeCompare(ub?.code ?? '')
    })
})

const slipUnit = computed(() => (slip.value ? unitById(condo.units, slip.value.unitId) : undefined))
const slipCharge = computed(() => (slip.value ? computeInterest(slip.value, condo.settings, NOW) : null))

function onGenerate() {
  const result = condo.generateDues(filters.competence)
  if (result.duplicated) ui.notifyWarning(t('dues.generateDuplicated'))
  else ui.notifySuccess(t('dues.generateDone', { count: result.created }, result.created))
}

function onPay(due: Due) {
  const unit = unitById(condo.units, due.unitId)
  condo.payDue(due.id)
  ui.notifySuccess(t('dues.paid', { code: unit?.code ?? '' }))
}

function onReopen(due: Due) {
  condo.reopenDue(due.id)
  ui.notifySuccess(t('dues.reopened'))
}

function onAgreement(due: Due) {
  condo.setAgreement(due.id, dueStatus(due, NOW) !== 'acordo')
  ui.notifySuccess(t('dues.agreementDone'))
}

function clear() {
  term.value = ''
  status.value = 'todas'
  filters.setBlock('todos')
}
</script>
