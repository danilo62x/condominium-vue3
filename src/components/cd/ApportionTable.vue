<template>
  <div class="surface-card rounded-2xl border shadow-theme-sm">
    <header class="border-b border-themed px-5 py-4">
      <h3 class="flex items-center gap-2 text-base font-semibold text-heading">
        <IconBase name="calculator" :size="18" class-name="text-brand-500" />
        {{ t('apportion.title') }}
      </h3>
      <p class="mt-1 text-sm text-muted">{{ t('apportion.subtitle', { competence }) }}</p>
    </header>

    <div class="flex flex-wrap items-end justify-between gap-3 border-b border-themed px-5 py-4">
      <div>
        <p class="text-xs text-muted">{{ t('apportion.expense') }}</p>
        <p class="mt-1 text-title-sm font-bold text-heading">{{ money(apportionment.expense) }}</p>
      </div>
      <p class="text-xs text-muted">{{ t('apportion.expenseHint', { count: entryCount }, entryCount) }}</p>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr class="border-b border-themed">
            <th class="px-5 py-2.5 font-medium text-muted">{{ t('apportion.colUnit') }}</th>
            <th class="px-5 py-2.5 text-right font-medium text-muted">{{ t('apportion.colFraction') }}</th>
            <th class="px-5 py-2.5 text-right font-medium text-muted">{{ t('apportion.colRaw') }}</th>
            <th class="px-5 py-2.5 text-right font-medium text-muted">{{ t('apportion.colAmount') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="line in lines" :key="line.unitId" class="border-b border-themed last:border-0">
            <td class="px-5 py-2.5 font-medium text-heading">{{ line.code }}</td>
            <td class="px-5 py-2.5 text-right font-mono text-xs text-muted">{{ fractionPercent(line.fraction) }}%</td>
            <td class="px-5 py-2.5 text-right font-mono text-xs text-muted">
              {{ money(Math.round(line.raw * 10000) / 10000) }}
            </td>
            <td class="px-5 py-2.5 text-right font-mono font-medium text-heading">
              {{ money(line.amount) }}
              <span v-if="line.adjustment !== 0" class="ml-1 text-[11px] font-normal text-brand-500">
                ({{ line.adjustment > 0 ? '+' : '' }}{{ money(line.adjustment) }})
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="apportionment.lines.length > preview" class="border-t border-themed px-5 py-3">
      <button
        type="button"
        class="focus-ring inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-brand-600 dark:text-brand-400"
        @click="expanded = !expanded"
      >
        <IconBase :name="expanded ? 'chevron-down' : 'chevron-right'" :size="14" />
        {{ expanded ? t('apportion.showLess') : t('apportion.showAll', { count: apportionment.lines.length }, apportionment.lines.length) }}
      </button>
    </div>

    <footer class="space-y-2 border-t border-themed px-5 py-4">
      <div class="flex items-center justify-between gap-3 text-sm">
        <span class="text-body">{{ t('apportion.sum') }}</span>
        <span class="font-mono font-semibold text-heading">{{ money(apportionment.total) }}</span>
      </div>
      <div class="flex items-center justify-between gap-3 text-sm">
        <span class="text-body">{{ t('apportion.difference') }}</span>
        <span :class="`font-mono font-semibold ${apportionment.closed ? 'text-success-600' : 'text-error-500'}`">
          {{ money(apportionment.difference) }}
        </span>
      </div>
      <div v-if="apportionment.residue !== 0" class="flex items-center justify-between gap-3 text-xs">
        <span class="text-muted">{{ t('apportion.residue') }}</span>
        <span class="font-mono text-muted">{{ money(apportionment.residue) }}</span>
      </div>

      <div
        :class="`mt-3 flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs ${
          apportionment.closed
            ? 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500'
            : 'bg-error-50 text-error-700 dark:bg-error-500/15 dark:text-error-500'
        }`"
      >
        <IconBase :name="apportionment.closed ? 'check-circle' : 'alert-triangle'" :size="15" class-name="mt-0.5 shrink-0" />
        <span>{{ apportionment.closed ? t('apportion.closed') : t('apportion.notClosed') }}</span>
      </div>

      <p v-if="apportionment.residue !== 0" class="text-xs text-muted">
        {{ t('apportion.residueNote', { code: adjustedCode }) }}
      </p>
      <p class="text-xs text-muted">{{ t('apportion.reserveFundNote', { percent: reserveFundPercent }) }}</p>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { formatCurrency } from '@/lib/format'
import { fractionPercent } from '@/lib/condo'
import type { Apportionment } from '@/data/query'

/**
 * A memória do rateio, linha a linha: fração da unidade, `despesa × fração`
 * e o valor arredondado. No pé, a conferência — a soma das cotas ordinárias
 * tem de bater exatamente com a despesa rateável do mês, e o resíduo de
 * arredondamento aparece nomeado, não escondido.
 */
const props = withDefaults(
  defineProps<{
    apportionment: Apportionment
    competence: string
    /** Quantos lançamentos de despesa entraram na base. */
    entryCount: number
    reserveFundPercent: number
    /** Quantas linhas mostrar antes de expandir. */
    preview?: number
  }>(),
  { preview: 8 }
)

const { t, locale } = useI18n()
const expanded = ref(false)
const money = (v: number) => formatCurrency(v, locale.value)

const lines = computed(() => (expanded.value ? props.apportionment.lines : props.apportionment.lines.slice(0, props.preview)))

const adjustedCode = computed(
  () => props.apportionment.lines.find((l) => l.unitId === props.apportionment.adjustedUnitId)?.code ?? '—'
)
</script>
