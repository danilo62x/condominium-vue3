<template>
  <div>
    <PageHeader :title="t('units.title')" :subtitle="t('units.subtitle')" />

    <FilterBar :search="term" :search-placeholder="t('units.searchPlaceholder')" @update:search="term = $event">
      <FilterSelect :value="filters.block" :label="t('units.filterBlock')" @update:value="filters.setBlock($event)">
        <option value="todos">{{ t('units.allBlocks') }}</option>
        <option v-for="b in blocks" :key="b" :value="b">{{ t('common.block') }} {{ b }}</option>
      </FilterSelect>
    </FilterBar>

    <div class="grid gap-5 lg:grid-cols-4">
      <div class="lg:col-span-3">
        <div v-if="rows.length === 0" class="surface-card rounded-2xl border">
          <EmptyState icon="building" :title="t('units.empty')" :description="t('units.emptyDesc')">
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
          <!-- A tabela rola no próprio contêiner: no celular são nove
               colunas, e esticar a página derrubaria o layout inteiro. -->
          <div class="overflow-x-auto">
            <table class="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr class="border-b border-themed">
                  <th class="px-5 py-3 font-medium text-muted">{{ t('units.colCode') }}</th>
                  <th class="px-5 py-3 font-medium text-muted">{{ t('units.colFloor') }}</th>
                  <th class="px-5 py-3 font-medium text-muted">{{ t('units.colKind') }}</th>
                  <th class="px-5 py-3 text-right font-medium text-muted">{{ t('units.colArea') }}</th>
                  <th class="px-5 py-3 text-right font-medium text-muted">{{ t('units.colFraction') }}</th>
                  <th class="px-5 py-3 font-medium text-muted">{{ t('units.colOwner') }}</th>
                  <th class="px-5 py-3 font-medium text-muted">{{ t('units.colResident') }}</th>
                  <th class="px-5 py-3 font-medium text-muted">{{ t('units.colFinance') }}</th>
                  <th class="px-5 py-3" />
                </tr>
              </thead>
              <tbody>
                <tr v-for="unit in rows" :key="unit.id" class="border-b border-themed last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                  <td class="px-5 py-3">
                    <RouterLink :to="`/app/unidades/${unit.id}`" class="inline-flex items-center gap-2 font-medium text-heading hover:text-brand-600">
                      <span class="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                        <IconBase :name="UNIT_KIND_ICON[unit.kind]" :size="14" />
                      </span>
                      {{ unit.code }}
                    </RouterLink>
                  </td>
                  <td class="px-5 py-3 text-muted">{{ t(`floor.${floorKey(unit.floor).key}`, floorKey(unit.floor).params) }}</td>
                  <td class="px-5 py-3 text-muted">{{ t(`unitKind.${unit.kind}`) }}</td>
                  <td class="px-5 py-3 text-right font-mono text-muted">{{ unit.areaM2 }} {{ t('common.sqm') }}</td>
                  <td class="px-5 py-3 text-right font-mono text-heading">{{ fractionPercent(unit.fraction) }}%</td>
                  <td class="max-w-[180px] truncate px-5 py-3 text-body">{{ ownerOf(unit, condo.people)?.name ?? '—' }}</td>
                  <td class="max-w-[180px] px-5 py-3 text-body">
                    <span class="block truncate">{{ residentsOf(unit, condo.people)[0]?.name ?? '—' }}</span>
                    <span class="block text-xs text-muted">
                      {{ unit.residentIds.includes(unit.ownerId) ? t('units.ownerLives') : t('units.rented') }}
                    </span>
                  </td>
                  <td class="px-5 py-3">
                    <Badge :color="standing(unit.id).color" dot>{{ t(`units.${standing(unit.id).key}`) }}</Badge>
                  </td>
                  <td class="px-5 py-3 text-right">
                    <RouterLink
                      :to="`/app/unidades/${unit.id}`"
                      class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-themed text-muted transition hover:text-heading"
                      :aria-label="t('common.details')"
                    >
                      <IconBase name="chevron-right" :size="15" />
                    </RouterLink>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 border-t border-themed px-5 py-3 text-sm">
            <span class="text-muted">{{ t('units.sumShown', { count: rows.length }, rows.length) }}</span>
            <span class="flex flex-wrap items-center gap-x-5 gap-y-1">
              <span class="text-muted">
                {{ t('units.totalArea') }}: <span class="font-mono font-medium text-heading">{{ totalArea }} {{ t('common.sqm') }}</span>
              </span>
              <span class="text-muted">
                {{ t('units.colFraction') }}: <span class="font-mono font-medium text-heading">{{ filteredPercent.toFixed(4) }}%</span>
              </span>
            </span>
          </div>
        </div>
      </div>

      <aside class="space-y-5">
        <FractionBar
          :percent="totalPercent"
          :closed="totalClosed"
          :units="condo.units.length"
          :note="rows.length !== condo.units.length ? t('units.sumFiltered', { count: condo.units.length }, condo.units.length) : undefined"
        />
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { useFiltersStore } from '@/stores/filters'
import { blocksOf, delinquency, fractionSumPercent, fractionsClosed, ownerOf, residentsOf, sortUnits } from '@/data/query'
import { NOW } from '@/lib/clock'
import { fractionPercent, floorKey, UNIT_KIND_ICON } from '@/lib/condo'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import FractionBar from '@/components/cd/FractionBar.vue'

const { t } = useI18n()
usePageTitle(() => t('units.title'))

const condo = useCondoStore()
const filters = useFiltersStore()

const term = ref('')

const blocks = computed(() => blocksOf(condo.units))

const rows = computed(() => {
  const q = term.value.trim().toLowerCase()
  return sortUnits(condo.units).filter((u) => {
    if (filters.block !== 'todos' && u.block !== filters.block) return false
    if (!q) return true
    const owner = ownerOf(u, condo.people)?.name.toLowerCase() ?? ''
    const residents = residentsOf(u, condo.people)
      .map((p) => p.name.toLowerCase())
      .join(' ')
    return u.code.toLowerCase().includes(q) || owner.includes(q) || residents.includes(q)
  })
})

const filteredPercent = computed(() => fractionSumPercent(rows.value))
const totalPercent = computed(() => fractionSumPercent(condo.units))
const totalClosed = computed(() => fractionsClosed(condo.units))
const totalArea = computed(() => rows.value.reduce((sum, u) => sum + u.areaM2, 0))

/** Situação financeira derivada: vencido manda, depois acordo. */
function standing(unitId: number) {
  const d = delinquency(condo.dues, { unitId }, NOW)
  if (d.overdue > 0) return { key: 'financeOverdue', color: 'error' as const }
  if (d.agreement > 0) return { key: 'financeAgreement', color: 'brand' as const }
  return { key: 'financeOk', color: 'success' as const }
}

function clear() {
  term.value = ''
  filters.setBlock('todos')
}
</script>
