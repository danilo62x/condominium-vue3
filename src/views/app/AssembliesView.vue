<template>
  <div v-if="!assembly || !quorum">
    <PageHeader :title="t('assemblies.title')" :subtitle="t('assemblies.subtitle')" />
    <div class="surface-card rounded-2xl border">
      <EmptyState icon="gavel" :title="t('assemblies.empty')" :description="t('assemblies.emptyDesc')" />
    </div>
  </div>

  <div v-else>
    <PageHeader :title="t('assemblies.title')" :subtitle="t('assemblies.subtitle')" />

    <div class="grid gap-5 xl:grid-cols-4">
      <!-- ---------------- Convocações ---------------- -->
      <aside class="xl:col-span-1">
        <h2 class="mb-3 text-sm font-semibold tracking-wider text-muted uppercase">{{ t('assemblies.listTitle') }}</h2>
        <ul class="space-y-3">
          <li v-for="row in condo.assemblies" :key="row.id">
            <button
              type="button"
              :class="`focus-ring w-full rounded-2xl border p-4 text-left transition ${
                row.id === assembly.id ? 'border-brand-500 bg-brand-25 dark:bg-brand-500/10' : 'surface-card hover:border-brand-300'
              }`"
              @click="selectedId = row.id"
            >
              <div class="flex flex-wrap items-center gap-2">
                <Badge :color="PHASE_COLOR[assemblyPhase(row, NOW)]" dot>{{ t(`assemblyPhase.${assemblyPhase(row, NOW)}`) }}</Badge>
                <span class="font-mono text-xs text-muted">{{ row.code }}</span>
              </div>
              <p class="mt-2 text-sm font-medium text-heading">{{ row.title }}</p>
              <p class="mt-1 text-xs text-muted">{{ t('assemblies.happensAt', { date: formatDate(row.happensAt, locale) }) }}</p>
            </button>
          </li>
        </ul>
      </aside>

      <!-- ---------------- Assembleia selecionada ---------------- -->
      <div class="space-y-5 xl:col-span-3">
        <section class="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div class="flex flex-wrap items-center gap-2">
            <Badge :color="PHASE_COLOR[phase]" dot>{{ t(`assemblyPhase.${phase}`) }}</Badge>
            <Badge color="gray">{{ t(`assemblyKind.${assembly.kind}`) }}</Badge>
            <span class="font-mono text-xs text-muted">{{ assembly.code }}</span>
          </div>
          <h2 class="mt-3 text-lg font-semibold text-heading">{{ assembly.title }}</h2>
          <ul class="mt-3 grid gap-2 text-sm text-muted sm:grid-cols-3">
            <li class="flex items-center gap-2">
              <IconBase name="megaphone" :size="15" class-name="shrink-0 text-brand-500" />
              {{ t('assemblies.calledAt', { date: formatDate(assembly.calledAt, locale) }) }}
            </li>
            <li class="flex items-center gap-2">
              <IconBase name="calendar" :size="15" class-name="shrink-0 text-brand-500" />
              {{ t('assemblies.happensAt', { date: formatDate(assembly.happensAt, locale) }) }}
            </li>
            <li class="flex items-center gap-2">
              <IconBase name="scale" :size="15" class-name="shrink-0 text-brand-500" />
              {{ t('assemblies.quorumRequired', { percent: assembly.quorumPercent }) }}
            </li>
          </ul>
        </section>

        <div class="grid gap-5 lg:grid-cols-3">
          <div class="lg:col-span-1">
            <QuorumMeter :quorum="quorum" />
          </div>

          <!-- ---------------- Voto ---------------- -->
          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm lg:col-span-2">
            <h3 class="text-sm font-semibold text-heading">{{ t('assemblies.voteTitle') }}</h3>

            <label class="mt-4 block space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('assemblies.voteUnit') }}</span>
              <select v-model.number="voterId" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body sm:max-w-xs">
                <option v-for="u in sortedUnits" :key="u.id" :value="u.id">{{ u.code }}</option>
              </select>
            </label>

            <p v-if="voter" class="mt-2 text-xs text-muted">{{ t('assemblies.voteWeight', { percent: fractionPercent(voter.fraction) }) }}</p>

            <!-- A regra clássica: unidade inadimplente não vota, e a tela
                 diz exatamente por quê e quanto está vencido. -->
            <p
              v-if="voter && !firstItemEligibility.allowed"
              class="mt-3 flex items-start gap-2 rounded-lg bg-error-50 px-3 py-2.5 text-xs text-error-700 dark:bg-error-500/15 dark:text-error-500"
            >
              <IconBase name="user-x" :size="15" class-name="mt-0.5 shrink-0" />
              {{ t(`assemblies.blocked.${firstItemEligibility.reason}`, { value: money(firstItemEligibility.overdue ?? 0) }) }}
            </p>
          </div>
        </div>

        <!-- ---------------- Pauta ---------------- -->
        <section>
          <h3 class="mb-3 text-sm font-semibold tracking-wider text-muted uppercase">{{ t('assemblies.agendaTitle') }}</h3>

          <div class="space-y-5">
            <article v-for="(item, index) in assembly.agenda" :key="item.id" class="surface-card rounded-2xl border p-5 shadow-theme-sm">
              <div class="flex flex-wrap items-center gap-2">
                <span class="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  {{ t('assemblies.agendaItem', { n: index + 1 }) }}
                </span>
                <h4 class="text-base font-semibold text-heading">{{ t(`assemblies.agenda.${item.title}`) }}</h4>
              </div>
              <p class="mt-2 text-sm text-muted">{{ item.description }}</p>

              <div class="mt-5 grid gap-5 lg:grid-cols-2">
                <VoteTally :tally="tallyItem(assembly, item.id, condo.units, condo.dues, NOW)" />

                <div>
                  <h5 class="text-sm font-semibold text-heading">{{ t('assemblies.voteOption') }}</h5>
                  <div class="mt-3 flex flex-wrap gap-2">
                    <button
                      v-for="option in item.options"
                      :key="option"
                      type="button"
                      :disabled="!itemEligibility(item.id).allowed"
                      :class="`focus-ring rounded-lg border px-3.5 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${
                        choice[item.id] === option ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`"
                      @click="choice[item.id] = option"
                    >
                      {{ t(`assemblies.options.${option}`) }}
                    </button>
                  </div>

                  <button
                    type="button"
                    :disabled="!itemEligibility(item.id).allowed || !choice[item.id]"
                    class="focus-ring mt-4 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
                    @click="onVote(item.id)"
                  >
                    <IconBase name="vote" :size="16" />
                    {{ t('assemblies.voteCta') }}
                  </button>

                  <p v-if="!itemEligibility(item.id).allowed" class="mt-3 text-xs text-muted">
                    {{ t(`assemblies.blocked.${itemEligibility(item.id).reason}`, { value: money(itemEligibility(item.id).overdue ?? 0) }) }}
                  </p>
                </div>
              </div>
            </article>
          </div>
        </section>

        <!-- ---------------- Ata ---------------- -->
        <section class="surface-card rounded-2xl border p-5 shadow-theme-sm">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <h3 class="flex items-center gap-2 text-sm font-semibold text-heading">
              <IconBase name="gavel" :size="16" class-name="text-brand-500" />
              {{ t('assemblies.minutesTitle') }}
            </h3>
            <button
              v-if="!assembly.minutes"
              type="button"
              :disabled="!canIssue"
              class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
              @click="onIssueMinutes"
            >
              <IconBase name="file-text" :size="16" />
              {{ t('assemblies.minutesIssue') }}
            </button>
          </div>

          <p v-if="assembly.minutes" class="mt-4 text-sm leading-relaxed text-body">{{ assembly.minutes }}</p>
          <template v-else>
            <p class="mt-4 text-sm text-muted">{{ t('assemblies.minutesEmpty') }}</p>
            <p
              v-if="!canIssue"
              class="mt-3 flex items-start gap-2 rounded-lg bg-warning-50 px-3 py-2.5 text-xs text-warning-700 dark:bg-warning-500/15 dark:text-warning-500"
            >
              <IconBase name="alert-triangle" :size="15" class-name="mt-0.5 shrink-0" />
              {{ t('assemblies.minutesBlocked') }}
            </p>
          </template>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { useUiStore } from '@/stores/ui'
import { assemblyPhase, assemblyQuorum, canIssueMinutes, sortUnits, tallyItem, unitById, voteEligibility } from '@/data/query'
import { NOW } from '@/lib/clock'
import { formatCurrency, formatDate } from '@/lib/format'
import { fractionPercent } from '@/lib/condo'
import PageHeader from '@/components/app/PageHeader.vue'
import IconBase from '@/components/ui/IconBase.vue'
import Badge from '@/components/ui/Badge.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import QuorumMeter from '@/components/cd/QuorumMeter.vue'
import VoteTally from '@/components/cd/VoteTally.vue'

const PHASE_COLOR = { convocada: 'warning', 'em-votacao': 'brand', encerrada: 'gray' } as const

const { t, locale } = useI18n()
usePageTitle(() => t('assemblies.title'))

const condo = useCondoStore()
const ui = useUiStore()

const sortedUnits = computed(() => sortUnits(condo.units))

const openAssembly = computed(() => condo.assemblies.find((a) => assemblyPhase(a, NOW) === 'em-votacao') ?? condo.assemblies[0])
const selectedId = ref<number>(openAssembly.value?.id ?? 0)
const voterId = ref<number>(sortedUnits.value[0]?.id ?? 1)
const choice = reactive<Record<number, string>>({})

const money = (v: number) => formatCurrency(v, locale.value)

const assembly = computed(() => condo.assemblies.find((a) => a.id === selectedId.value) ?? openAssembly.value)
const phase = computed(() => (assembly.value ? assemblyPhase(assembly.value, NOW) : 'convocada'))
const quorum = computed(() => (assembly.value ? assemblyQuorum(assembly.value, condo.units, condo.dues, NOW) : null))
const voter = computed(() => unitById(condo.units, voterId.value))

const canIssue = computed(() => (assembly.value ? canIssueMinutes(assembly.value, condo.units, condo.dues, NOW) : false))

function itemEligibility(itemId: number) {
  if (!voter.value || !assembly.value) return { allowed: false, reason: 'inactive' as const }
  return voteEligibility(voter.value, assembly.value, itemId, condo.dues, NOW)
}

const firstItemEligibility = computed(() => {
  if (!voter.value || !assembly.value) return { allowed: false, reason: 'inactive' as const }
  return voteEligibility(voter.value, assembly.value, assembly.value.agenda[0].id, condo.dues, NOW)
})

function onVote(itemId: number) {
  if (!voter.value || !assembly.value) return
  const option = choice[itemId]
  if (!option) return
  const result = condo.castVote(assembly.value.id, itemId, voter.value.id, option)
  if (!result.ok) {
    const reason = result.eligibility.reason ?? 'closed'
    ui.notifyError(t(`assemblies.blocked.${reason}`, { value: money(result.eligibility.overdue ?? 0) }))
    return
  }
  ui.notifySuccess(t('assemblies.voted', { code: voter.value.code }))
}

function onIssueMinutes() {
  if (!assembly.value || !quorum.value) return
  const text = t('assemblies.minutesGenerated', { code: assembly.value.code, percent: quorum.value.percent.toFixed(2) })
  if (condo.issueMinutes(assembly.value.id, text)) ui.notifySuccess(t('assemblies.minutesDone'))
  else ui.notifyError(t('assemblies.minutesBlocked'))
}
</script>
