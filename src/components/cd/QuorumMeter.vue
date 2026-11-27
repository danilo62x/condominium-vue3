<template>
  <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h4 class="flex items-center gap-2 text-sm font-semibold text-heading">
        <IconBase name="scale" :size="16" class-name="text-brand-500" />
        {{ t('assemblies.quorumTitle') }}
      </h4>
      <span class="font-mono text-title-sm font-bold text-heading">{{ quorum.percent.toFixed(2) }}%</span>
    </div>

    <div class="relative mt-4 h-3 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
      <div
        :class="`h-full rounded-full transition-[width] ${quorum.reached ? 'bg-success-500' : 'bg-warning-500'}`"
        :style="{ width: `${width}%` }"
      />
      <span class="absolute top-0 h-full w-0.5 bg-gray-500 dark:bg-gray-300" :style="{ left: `${mark}%` }" aria-hidden="true" />
    </div>

    <p class="mt-2 text-xs text-muted">{{ t('assemblies.quorumRequired', { percent: quorum.requiredPercent }) }}</p>

    <p
      :class="`mt-3 flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs ${
        quorum.reached
          ? 'bg-success-50 text-success-700 dark:bg-success-500/15 dark:text-success-500'
          : 'bg-warning-50 text-warning-700 dark:bg-warning-500/15 dark:text-warning-500'
      }`"
    >
      <IconBase :name="quorum.reached ? 'check-circle' : 'alert-triangle'" :size="14" class-name="mt-0.5 shrink-0" />
      {{
        quorum.reached
          ? t('assemblies.quorumReached', { percent: quorum.percent.toFixed(2) })
          : t('assemblies.quorumMissing', { percent: quorum.missingPercent.toFixed(2) })
      }}
    </p>

    <p class="mt-2 text-xs text-muted">{{ t('assemblies.quorumUnits', { count: quorum.votedUnits }, quorum.votedUnits) }} / {{ quorum.totalUnits }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import type { QuorumResult } from '@/data/query'

/**
 * O quórum é a soma das frações que votaram contra o mínimo da convenção.
 * A marca do exigido fica desenhada na barra: dá para ver de longe se a ata
 * pode ou não ser lavrada.
 */
const props = defineProps<{ quorum: QuorumResult }>()

const { t } = useI18n()
const width = computed(() => Math.min(100, Math.max(0, props.quorum.percent)))
const mark = computed(() => Math.min(100, Math.max(0, props.quorum.requiredPercent)))
</script>
