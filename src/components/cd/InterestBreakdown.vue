<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h4 class="flex items-center gap-2 text-sm font-semibold text-heading">
        <IconBase name="calculator" :size="16" class-name="text-brand-500" />
        {{ t('interest.title') }}
      </h4>
      <span
        v-if="charge.days > 0"
        class="rounded-full bg-error-50 px-2.5 py-1 text-xs font-medium text-error-600 dark:bg-error-500/15 dark:text-error-500"
      >
        {{ t('interest.lateBy', { count: charge.days }, charge.days) }}
      </span>
    </div>

    <div
      v-if="charge.days === 0"
      class="flex items-start gap-2 rounded-lg bg-success-50 px-3 py-2.5 text-xs text-success-700 dark:bg-success-500/15 dark:text-success-500"
    >
      <IconBase name="check-circle" :size="16" class-name="mt-0.5 shrink-0" />
      <span>{{ t('interest.onTime') }}</span>
    </div>

    <ul class="divide-y divide-themed rounded-xl border border-themed">
      <li
        v-for="(line, i) in charge.lines"
        :key="`${line.key}-${i}`"
        :class="`flex items-start justify-between gap-3 px-3.5 py-2.5 ${line.check ? 'bg-gray-50 dark:bg-gray-800/60' : ''}`"
      >
        <span :class="`min-w-0 text-xs ${line.check ? 'font-semibold text-heading' : 'text-body'}`">
          {{ lineLabel(line.key, line.params) }}
          <span v-if="line.key === 'interest'" class="mt-0.5 block text-[11px] text-muted">
            {{
              t('interest.interestHint', {
                monthly: numberFmt(Number(line.params?.monthly ?? 0), 2),
                daily: numberFmt(Number(line.params?.daily ?? 0), 4),
              })
            }}
          </span>
        </span>
        <span :class="`shrink-0 font-mono text-sm ${line.check ? 'font-bold text-heading' : 'font-medium text-heading'}`">
          {{ money(line.amount) }}
        </span>
      </li>
    </ul>

    <p class="text-xs text-muted">{{ t('interest.chargedNote') }}</p>
    <p v-if="chargedOnPay != null && chargedOnPay > 0" class="text-xs text-muted">
      {{ t('interest.chargedOnPay', { value: money(chargedOnPay) }) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { formatCurrency } from '@/lib/format'
import type { InterestResult } from '@/data/query'

/**
 * A memória de multa e juros de uma cota vencida — uma linha por parcela,
 * não só o total. O valor é calculado na hora da consulta: o campo
 * `interest` da cota só guarda o que foi efetivamente cobrado na baixa.
 */
defineProps<{
  charge: InterestResult
  /** Juros que já foram gravados na baixa, quando a cota está paga. */
  chargedOnPay?: number
}>()

const { t, locale } = useI18n()
const money = (v: number) => formatCurrency(v, locale.value)
const numberFmt = (v: number, digits = 4) =>
  new Intl.NumberFormat(locale.value === 'pt-BR' ? 'pt-BR' : locale.value === 'es' ? 'es-ES' : 'en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(v)

function lineLabel(key: string, params?: Record<string, string | number>): string {
  if (key === 'principal') return t('interest.principal')
  if (key === 'fine') return t('interest.fine', { percent: numberFmt(Number(params?.percent ?? 0), 2) })
  if (key === 'interest') return t('interest.interest', { count: Number(params?.count ?? 0) }, Number(params?.count ?? 0))
  return t('interest.total')
}
</script>
