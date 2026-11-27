<template>
  <span v-if="!unit" class="text-muted">—</span>
  <RouterLink v-else-if="link" :to="`/app/unidades/${unit.id}`" class="inline-flex transition hover:opacity-80">
    <span class="inline-flex min-w-0 items-center gap-2">
      <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <IconBase :name="UNIT_KIND_ICON[unit.kind]" :size="14" />
      </span>
      <span class="min-w-0">
        <span class="block font-medium text-heading">{{ unit.code }}</span>
        <span v-if="detailed" class="block text-xs text-muted">
          {{ t(`unitKind.${unit.kind}`) }} · {{ t(`floor.${floor.key}`, floor.params) }}
        </span>
      </span>
    </span>
  </RouterLink>
  <span v-else class="inline-flex min-w-0 items-center gap-2">
    <span class="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
      <IconBase :name="UNIT_KIND_ICON[unit.kind]" :size="14" />
    </span>
    <span class="min-w-0">
      <span class="block font-medium text-heading">{{ unit.code }}</span>
      <span v-if="detailed" class="block text-xs text-muted">
        {{ t(`unitKind.${unit.kind}`) }} · {{ t(`floor.${floor.key}`, floor.params) }}
      </span>
    </span>
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBase from '@/components/ui/IconBase.vue'
import { UNIT_KIND_ICON, floorKey } from '@/lib/condo'
import type { Unit } from '@/data/types'

/** O código da unidade com o ícone do tipo — usado em tabela, lista e drawer. */
const props = withDefaults(
  defineProps<{
    unit: Unit | undefined
    /** Mostra o andar e o tipo ao lado do código. */
    detailed?: boolean
    /** Vira link para a ficha da unidade. */
    link?: boolean
  }>(),
  { detailed: false, link: false }
)

const { t } = useI18n()

const floor = computed(() => floorKey(props.unit?.floor ?? 0))
</script>
