<template>
  <div>
    <PageHeader :title="t('tickets.title')" :subtitle="t('tickets.subtitle')">
      <template #action>
        <button
          type="button"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
          @click="formOpen = true"
        >
          <IconBase name="plus" :size="16" />
          {{ t('tickets.newCta') }}
        </button>
      </template>
    </PageHeader>

    <div class="surface-card mb-5 rounded-xl border p-4">
      <h2 class="text-xs font-semibold tracking-wider text-muted uppercase">{{ t('tickets.slaTitle') }}</h2>
      <div class="mt-3 flex flex-wrap gap-3">
        <span v-for="p in PRIORITIES" :key="p" class="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-1.5 dark:bg-gray-800/60">
          <PriorityPill :priority="p" />
          <span class="text-xs text-muted">{{ slaLabel(p) }}</span>
        </span>
      </div>
      <p class="mt-3 text-xs text-muted">{{ t('tickets.slaHint') }}</p>
    </div>

    <FilterBar :search="term" :search-placeholder="t('tickets.searchPlaceholder')" @update:search="term = $event">
      <FilterSelect :value="status" :label="t('tickets.filterStatus')" @update:value="status = $event">
        <option value="todas">{{ t('common.allF') }}</option>
        <option v-for="s in TICKET_STATUSES" :key="s" :value="s">{{ t(`ticketStatus.${s}`) }}</option>
      </FilterSelect>
      <FilterSelect :value="priority" :label="t('tickets.filterPriority')" @update:value="priority = $event">
        <option value="todas">{{ t('common.allF') }}</option>
        <option v-for="p in PRIORITIES" :key="p" :value="p">{{ t(`priority.${p}`) }}</option>
      </FilterSelect>
      <FilterSelect :value="kind" :label="t('tickets.filterKind')" @update:value="kind = $event">
        <option value="todos">{{ t('common.all') }}</option>
        <option v-for="k in TICKET_KINDS" :key="k" :value="k">{{ t(`ticketKind.${k}`) }}</option>
      </FilterSelect>
    </FilterBar>

    <p class="mb-3 text-xs text-muted">
      {{ t('tickets.count', { count: rows.length }, rows.length) }}
      <template v-if="lateCount > 0">
        ·
        <span class="text-error-500">{{ t('tickets.lateCount', { count: lateCount }, lateCount) }}</span>
      </template>
    </p>

    <div v-if="rows.length === 0" class="surface-card rounded-2xl border">
      <EmptyState icon="wrench" :title="t('tickets.empty')" :description="t('tickets.emptyDesc')">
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

    <ul v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <li v-for="ticket in rows" :key="ticket.id">
        <button
          type="button"
          class="surface-card focus-ring flex h-full w-full flex-col rounded-2xl border p-5 text-left shadow-theme-sm transition hover:shadow-theme-md"
          @click="detailId = ticket.id"
        >
          <div class="flex items-start justify-between gap-3">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
              <IconBase :name="TICKET_KIND_ICON[ticket.kind]" :size="17" />
            </span>
            <div class="flex flex-col items-end gap-1.5">
              <TicketPill :status="ticket.status" />
              <PriorityPill :priority="ticket.priority" />
            </div>
          </div>

          <h3 class="mt-3 text-sm font-semibold text-heading">{{ ticket.title }}</h3>
          <p class="mt-1.5 line-clamp-2 text-xs text-muted">{{ ticket.description }}</p>

          <div class="mt-4 flex items-center justify-between gap-3">
            <UnitTag :unit="unitById(condo.units, ticket.unitId)" />
            <span class="text-xs text-muted">{{ formatDate(ticket.openedAt, locale) }}</span>
          </div>

          <div class="mt-3 flex items-center justify-between gap-3 border-t border-themed pt-3">
            <span class="flex min-w-0 items-center gap-2">
              <Avatar :src="personById(condo.people, ticket.ownerId)?.avatar" :name="personById(condo.people, ticket.ownerId)?.name" size="xs" />
              <span class="truncate text-xs text-muted">{{ personById(condo.people, ticket.ownerId)?.name ?? '—' }}</span>
            </span>
            <span :class="`shrink-0 text-xs font-medium ${deadlineText(ticket).late ? 'text-error-500' : 'text-muted'}`">
              {{ deadlineText(ticket).text }}
            </span>
          </div>
        </button>
      </li>
    </ul>

    <!-- ---------------- Detalhe ---------------- -->
    <Drawer
      :open="detail !== null"
      :title="detail?.title"
      :subtitle="detail ? `${unitById(condo.units, detail.unitId)?.code} · ${t(`ticketKind.${detail.kind}`)}` : ''"
      width="max-w-lg"
      @close="detailId = null"
    >
      <div v-if="detail" class="space-y-5">
        <div class="flex flex-wrap items-center gap-2">
          <TicketPill :status="detail.status" />
          <PriorityPill :priority="detail.priority" />
          <span
            :class="`rounded-full px-2.5 py-1 text-xs font-medium ${
              deadlineText(detail).late ? 'bg-error-50 text-error-600 dark:bg-error-500/15 dark:text-error-500' : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
            }`"
          >
            {{ deadlineText(detail).text }}
          </span>
        </div>

        <p class="text-sm text-body">{{ detail.description }}</p>

        <dl class="grid grid-cols-2 gap-3 text-xs">
          <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
            <dt class="text-muted">{{ t('tickets.openedBy') }}</dt>
            <dd class="mt-1 font-medium text-heading">{{ personById(condo.people, detail.openedById)?.name ?? '—' }}</dd>
          </div>
          <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
            <dt class="text-muted">{{ t('tickets.owner') }}</dt>
            <dd class="mt-1 font-medium text-heading">{{ personById(condo.people, detail.ownerId)?.name ?? '—' }}</dd>
          </div>
          <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
            <dt class="text-muted">{{ t('common.date') }}</dt>
            <dd class="mt-1 font-medium text-heading">{{ formatDate(detail.openedAt, locale) }}</dd>
          </div>
          <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
            <dt class="text-muted">{{ t('tickets.slaTitle') }}</dt>
            <dd class="mt-1 font-medium text-heading">{{ slaLabel(detail.priority) }}</dd>
          </div>
        </dl>

        <div>
          <h4 class="text-sm font-semibold text-heading">{{ t('tickets.moveTo') }}</h4>
          <div class="mt-2 flex flex-wrap gap-2">
            <button
              v-for="s in TICKET_STATUSES"
              :key="s"
              type="button"
              :disabled="detail.status === s"
              class="focus-ring rounded-lg border border-themed px-3 py-1.5 text-xs font-medium text-body transition hover:bg-gray-50 disabled:opacity-40 dark:hover:bg-gray-800"
              @click="onMove(detail.id, s)"
            >
              {{ t(`ticketStatus.${s}`) }}
            </button>
          </div>
        </div>

        <label class="block space-y-1.5">
          <span class="block text-sm font-semibold text-heading">{{ t('tickets.assign') }}</span>
          <select
            :value="detail.ownerId"
            class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body"
            @change="onAssign(detail.id, Number(($event.target as HTMLSelectElement).value))"
          >
            <option v-for="p in staff" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </label>

        <div>
          <h4 class="text-sm font-semibold text-heading">{{ t('tickets.historyTitle') }}</h4>
          <ol class="mt-3 space-y-3 border-l border-themed pl-4">
            <li v-for="(entry, i) in detail.log" :key="i" class="relative">
              <span class="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full bg-brand-500" />
              <p class="text-sm text-body"><SeededText :text="entry.text" scope="tickets.log" /></p>
              <p class="mt-0.5 text-xs text-muted">{{ personById(condo.people, entry.byId)?.name ?? '—' }} · {{ formatDateTime(entry.at, locale) }}</p>
            </li>
          </ol>

          <div class="mt-4 flex gap-2">
            <input
              v-model="note"
              :placeholder="t('tickets.notePlaceholder')"
              class="focus-ring min-w-0 flex-1 rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body placeholder:text-muted"
            />
            <button
              type="button"
              :disabled="!note.trim()"
              class="focus-ring shrink-0 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
              @click="onAddNote(detail.id)"
            >
              {{ t('tickets.addNote') }}
            </button>
          </div>
        </div>
      </div>
    </Drawer>

    <!-- ---------------- Nova ocorrência ---------------- -->
    <ModalBase :open="formOpen" :title="t('tickets.newTitle')" :subtitle="t('tickets.newSubtitle')" size="lg" @close="formOpen = false">
      <div class="grid gap-4 sm:grid-cols-2">
        <label class="space-y-1.5">
          <span class="block text-sm font-medium text-heading">{{ t('tickets.fieldUnit') }}</span>
          <select v-model.number="draft.unitId" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body">
            <option v-for="u in sortedUnits" :key="u.id" :value="u.id">{{ u.code }}</option>
          </select>
        </label>

        <label class="space-y-1.5">
          <span class="block text-sm font-medium text-heading">{{ t('tickets.fieldKind') }}</span>
          <select v-model="draft.kind" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body">
            <option v-for="k in TICKET_KINDS" :key="k" :value="k">{{ t(`ticketKind.${k}`) }}</option>
          </select>
        </label>

        <label class="space-y-1.5 sm:col-span-2">
          <span class="block text-sm font-medium text-heading">{{ t('tickets.fieldTitle') }}</span>
          <input v-model="draft.title" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
        </label>

        <label class="space-y-1.5 sm:col-span-2">
          <span class="block text-sm font-medium text-heading">{{ t('tickets.fieldDescription') }}</span>
          <textarea v-model="draft.description" :rows="4" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
        </label>

        <label class="space-y-1.5">
          <span class="block text-sm font-medium text-heading">{{ t('tickets.fieldPriority') }}</span>
          <select v-model="draft.priority" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body">
            <option v-for="p in PRIORITIES" :key="p" :value="p">{{ t(`priority.${p}`) }}</option>
          </select>
        </label>

        <label class="space-y-1.5">
          <span class="block text-sm font-medium text-heading">{{ t('tickets.fieldOwner') }}</span>
          <select v-model.number="draft.ownerId" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body">
            <option v-for="p in staff" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
        </label>
      </div>

      <p class="mt-4 flex items-start gap-2 rounded-lg bg-brand-50 px-3 py-2.5 text-xs text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">
        <IconBase name="clock" :size="15" class-name="mt-0.5 shrink-0" />
        {{ t('tickets.slaHint') }} {{ slaLabel(draft.priority) }}
      </p>

      <template #footer="{ close }">
        <button
          type="button"
          class="focus-ring rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="close"
        >
          {{ t('common.cancel') }}
        </button>
        <button
          type="button"
          :disabled="!draft.title.trim()"
          class="focus-ring rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
          @click="submitDraft(); close()"
        >
          {{ t('tickets.submit') }}
        </button>
      </template>
    </ModalBase>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import { useUiStore } from '@/stores/ui'
import { SLA_DAYS, isTicketLate, personById, sortUnits, ticketHoursLeft, ticketLateDays, unitById } from '@/data/query'
import { NOW } from '@/lib/clock'
import { formatDate, formatDateTime } from '@/lib/format'
import { PRIORITIES, TICKET_KINDS, TICKET_KIND_ICON, TICKET_STATUSES } from '@/lib/condo'
import PageHeader from '@/components/app/PageHeader.vue'
import FilterBar from '@/components/ui/FilterBar.vue'
import FilterSelect from '@/components/ui/FilterSelect.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import ModalBase from '@/components/ui/ModalBase.vue'
import Drawer from '@/components/ui/Drawer.vue'
import Avatar from '@/components/ui/Avatar.vue'
import UnitTag from '@/components/cd/UnitTag.vue'
import SeededText from '@/components/cd/SeededText.vue'
import PriorityPill from '@/components/cd/PriorityPill.vue'
import TicketPill from '@/components/cd/TicketPill.vue'
import type { Priority, Ticket, TicketKind, TicketStatus } from '@/data/types'

const { t, locale } = useI18n()
usePageTitle(() => t('tickets.title'))

const condo = useCondoStore()
const ui = useUiStore()

const term = ref('')
const status = ref('todas')
const priority = ref('todas')
const kind = ref('todos')
const detailId = ref<number | null>(null)
const formOpen = ref(false)
const note = ref('')

const sortedUnits = computed(() => sortUnits(condo.units))
const staff = computed(() => condo.people.filter((p) => p.role === 'sindico' || p.role === 'zelador' || p.role === 'conselho'))

const draft = reactive<{
  unitId: number
  kind: TicketKind
  title: string
  description: string
  priority: Priority
  ownerId: number
}>({
  unitId: sortedUnits.value[0]?.id ?? 1,
  kind: 'manutencao',
  title: '',
  description: '',
  priority: 'media',
  ownerId: 2,
})

const rows = computed(() => {
  const q = term.value.trim().toLowerCase()
  return condo.tickets
    .filter((ticket) => {
      if (status.value !== 'todas' && ticket.status !== status.value) return false
      if (priority.value !== 'todas' && ticket.priority !== priority.value) return false
      if (kind.value !== 'todos' && ticket.kind !== kind.value) return false
      if (!q) return true
      const code = unitById(condo.units, ticket.unitId)?.code.toLowerCase() ?? ''
      return ticket.title.toLowerCase().includes(q) || ticket.description.toLowerCase().includes(q) || code.includes(q)
    })
    .sort((a, b) => b.openedAt.localeCompare(a.openedAt))
})

const lateCount = computed(() => rows.value.filter((r) => isTicketLate(r, NOW)).length)
const detail = computed(() => (detailId.value ? (condo.tickets.find((x) => x.id === detailId.value) ?? null) : null))

function submitDraft() {
  if (!draft.title.trim()) return
  const ticket = condo.openTicket(draft)
  const unit = unitById(condo.units, ticket.unitId)
  ui.notifySuccess(t('tickets.created', { code: unit?.code ?? '' }))
  formOpen.value = false
  draft.title = ''
  draft.description = ''
}

function slaLabel(p: Priority) {
  return t('tickets.slaDays', { count: SLA_DAYS[p] }, SLA_DAYS[p])
}

function deadlineText(ticket: Ticket): { text: string; late: boolean } {
  const lateDays = ticketLateDays(ticket, NOW)
  if (lateDays > 0) return { text: t('tickets.lateBy', { count: lateDays }, lateDays), late: true }
  const hours = ticketHoursLeft(ticket, NOW)
  if (ticket.status === 'resolvida' || ticket.status === 'cancelada') {
    return { text: t('tickets.onTime'), late: false }
  }
  if (hours <= 48) return { text: t('tickets.hoursLeft', { count: Math.max(0, hours) }, Math.max(0, hours)), late: false }
  return { text: t('tickets.dueAt', { date: formatDate(ticket.dueAt, locale.value) }), late: false }
}

function onMove(id: number, s: TicketStatus) {
  condo.moveTicket(id, s)
  ui.notifySuccess(t('tickets.moved', { status: t(`ticketStatus.${s}`) }))
}

function onAssign(id: number, ownerId: number) {
  condo.assignTicket(id, ownerId)
  ui.notifySuccess(t('tickets.assigned'))
}

function onAddNote(id: number) {
  if (!note.value.trim()) return
  condo.addTicketNote(id, 1, note.value.trim())
  note.value = ''
  ui.notifySuccess(t('tickets.noteAdded'))
}

function clear() {
  term.value = ''
  status.value = 'todas'
  priority.value = 'todas'
  kind.value = 'todos'
}
</script>
