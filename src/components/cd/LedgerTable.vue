<template>
  <div class="surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
    <header class="border-b border-themed px-5 py-4">
      <h3 class="text-base font-semibold text-heading">{{ title }}</h3>
    </header>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr class="border-b border-themed">
            <th class="px-5 py-2.5 font-medium text-muted">{{ t('ledger.colCategory') }}</th>
            <th class="px-5 py-2.5 text-right font-medium text-muted">{{ t('ledger.colActual') }}</th>
            <th class="px-5 py-2.5 text-right font-medium text-muted">{{ t('ledger.colPlanned') }}</th>
            <th class="px-5 py-2.5 text-right font-medium text-muted">{{ t('ledger.colVariance') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.category" class="border-b border-themed last:border-0">
            <td class="px-5 py-2.5">
              <span class="block text-body">{{ t(`ledger.categories.${row.category}`) }}</span>
              <span class="block text-xs text-muted">{{ t(`ledger.labels.${row.label}`) }}</span>
            </td>
            <td class="px-5 py-2.5 text-right font-mono font-medium text-heading">{{ money(row.amount) }}</td>
            <td class="px-5 py-2.5 text-right font-mono text-muted">{{ money(row.planned) }}</td>
            <td :class="`px-5 py-2.5 text-right font-mono font-medium ${varianceClass(row.variance)}`">
              {{ row.variance > 0 ? '+' : '' }}{{ money(row.variance) }}
              <span v-if="row.planned > 0" class="ml-1 text-[11px] font-normal">
                ({{ row.variancePercent > 0 ? '+' : '' }}{{ row.variancePercent.toFixed(1) }}%)
              </span>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr class="border-t border-themed bg-gray-50 dark:bg-gray-800/60">
            <td class="px-5 py-3 font-semibold text-heading">{{ t('common.total') }}</td>
            <td class="px-5 py-3 text-right font-mono font-bold text-heading">{{ money(total) }}</td>
            <td class="px-5 py-3 text-right font-mono text-muted">{{ money(planned) }}</td>
            <td :class="`px-5 py-3 text-right font-mono font-bold ${varianceClass(variance)}`">
              {{ variance > 0 ? '+' : '' }}{{ money(variance) }}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>

    <footer class="flex items-center gap-2 border-t border-themed px-5 py-3 text-xs text-muted">
      <IconBase :name="good(variance) ? 'check-circle' : 'alert-triangle'" :size="14" :class-name="good(variance) ? 'text-success-600' : 'text-warning-600'" />
      {{ variance === 0 ? t('ledger.onBudget') : good(variance) ? t('ledger.underBudget') : t('ledger.overBudget') }}
    </footer>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { formatCurrency } from '@/lib/format'
import type { LedgerRow } from '@/data/query'

/**
 * Rubrica por rubrica, com realizado, previsto e a variação. Em despesa,
 * gastar mais que o previsto é ruim; em receita, arrecadar menos é ruim —
 * a cor segue essa leitura, não o sinal do número.
 */
const props = defineProps<{
  title: string
  rows: LedgerRow[]
  kind: 'receita' | 'despesa'
}>()

const { t, locale } = useI18n()
const money = (v: number) => formatCurrency(v, locale.value)

const total = computed(() => props.rows.reduce((s, r) => s + r.amount, 0))
const planned = computed(() => props.rows.reduce((s, r) => s + r.planned, 0))
const variance = computed(() => Math.round((total.value - planned.value) * 100) / 100)

/** Variação favorável: despesa abaixo do previsto ou receita acima. */
function good(v: number) {
  return props.kind === 'despesa' ? v <= 0 : v >= 0
}

function varianceClass(v: number) {
  return v === 0 ? 'text-muted' : good(v) ? 'text-success-600' : 'text-error-500'
}
</script>
