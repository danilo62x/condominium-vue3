<template>
  <div
    :class="`rounded-xl border p-4 ${
      closed
        ? 'border-success-200 bg-success-25 dark:border-success-500/30 dark:bg-success-500/10'
        : 'border-warning-200 bg-warning-25 dark:border-warning-500/30 dark:bg-warning-500/10'
    }`"
  >
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="flex items-center gap-2 text-sm font-semibold text-heading">
        <IconBase
          :name="closed ? 'check-circle' : 'alert-triangle'"
          :size="16"
          :class-name="closed ? 'text-success-600' : 'text-warning-600'"
        />
        {{ t('units.sumTitle') }}
      </p>
      <p class="font-mono text-sm font-semibold text-heading">{{ percent.toFixed(4) }}%</p>
    </div>

    <div class="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/70 dark:bg-gray-900/40">
      <div
        :class="`h-full rounded-full transition-[width] ${closed ? 'bg-success-500' : 'bg-warning-500'}`"
        :style="{ width: `${width}%` }"
      />
    </div>

    <p class="mt-2 text-xs text-muted">{{ closed ? t('units.sumOk') : t('units.sumFail') }}</p>
    <p class="mt-1 text-xs text-muted">{{ t('apportion.unitsCounted', { count: units }, units) }}</p>
    <p v-if="note" class="mt-1 text-xs text-muted">{{ note }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'

/**
 * A conferência das frações ideais. Verde só quando fecha 100% — se não
 * fechar, o rateio inteiro sai errado, e a tela precisa dizer isso.
 */
const props = defineProps<{
  /** Soma das frações em porcentagem. */
  percent: number
  closed: boolean
  units: number
  /** Texto extra quando o recorte da tela não é o condomínio inteiro. */
  note?: string
}>()

const { t } = useI18n()

const width = computed(() => Math.min(100, Math.max(0, props.percent)))
</script>
