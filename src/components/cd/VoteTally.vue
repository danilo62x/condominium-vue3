<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h4 class="text-sm font-semibold text-heading">{{ t('assemblies.tallyTitle') }}</h4>
      <p class="text-xs text-muted">{{ t('assemblies.tallySubtitle') }}</p>
    </div>

    <div v-if="!hasVotes" class="rounded-xl border border-themed">
      <EmptyState icon="vote" :title="t('assemblies.tallyEmpty')" />
    </div>
    <ul v-else class="space-y-3">
      <li v-for="(option, i) in tally.options" :key="option.option">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <span class="text-sm font-medium text-heading">{{ t(`assemblies.options.${option.option}`) }}</span>
          <span class="text-xs text-muted">
            {{ t('assemblies.tallyWeight', { percent: option.weight.toFixed(2) }) }}
            ·
            {{ t('assemblies.tallyVotes', { count: option.count }, option.count) }}
          </span>
        </div>
        <div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
          <div
            :class="`h-full rounded-full transition-[width] ${BAR[i % BAR.length]}`"
            :style="{ width: `${Math.min(100, option.share)}%` }"
          />
        </div>
      </li>
    </ul>

    <p v-if="hasVotes && tally.leader" class="flex items-center gap-1.5 text-xs font-medium text-heading">
      <IconBase name="award" :size="14" class-name="text-brand-500" />
      {{ t('assemblies.tallyLeader', { option: t(`assemblies.options.${tally.leader.option}`) }) }}
    </p>

    <p
      v-if="tally.discarded > 0"
      class="flex items-start gap-2 rounded-lg bg-warning-50 px-3 py-2 text-xs text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
    >
      <IconBase name="alert-triangle" :size="14" class-name="mt-0.5 shrink-0" />
      {{ t('assemblies.discarded', { count: tally.discarded }, tally.discarded) }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import type { ItemTally } from '@/data/query'

const BAR: string[] = ['bg-success-500', 'bg-error-500', 'bg-gray-400', 'bg-brand-500']

/**
 * Apuração ponderada: a barra é a fração ideal somada, não a contagem de
 * cabeças. O número de votos aparece ao lado justamente para deixar claro
 * que uma coisa não é a outra.
 */
const props = defineProps<{ tally: ItemTally }>()

const { t } = useI18n()

const hasVotes = computed(() => props.tally.votedUnits > 0)
</script>
