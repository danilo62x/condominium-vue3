<template>
  <div v-if="!unit">
    <PageHeader :title="t('unitDetail.notFound')" />
    <div class="surface-card rounded-2xl border">
      <EmptyState icon="building" :title="t('unitDetail.notFound')" :description="t('unitDetail.notFoundDesc')">
        <template #action>
          <RouterLink
            to="/app/unidades"
            class="focus-ring inline-flex rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
          >
            {{ t('unitDetail.back') }}
          </RouterLink>
        </template>
      </EmptyState>
    </div>
  </div>

  <div v-else>
    <PageHeader
      :title="unit.code"
      :subtitle="t('unitDetail.subtitle', { kind: t(`unitKind.${unit.kind}`), area: unit.areaM2, fraction: fractionPercent(unit.fraction) })"
      :crumbs="[
        { label: t('appNav.units'), href: '/app/unidades' },
        { label: `${t('common.block')} ${unit.block}` },
        { label: t(`floor.${floor.key}`, floor.params) },
        { label: unit.code },
      ]"
    >
      <template #action>
        <RouterLink
          to="/app/unidades"
          class="focus-ring inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <IconBase name="chevron-left" :size="16" />
          {{ t('unitDetail.back') }}
        </RouterLink>
      </template>
    </PageHeader>

    <Tabs v-model="tab" :tabs="tabs">
      <template #default="{ index }">
        <!-- ---------------- Cadastro ---------------- -->
        <div v-if="index === 0" class="grid gap-5 lg:grid-cols-2">
          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <h3 class="text-sm font-semibold tracking-wider text-muted uppercase">{{ t('unitDetail.ownerTitle') }}</h3>
            <div v-if="owner" class="mt-4 flex items-center gap-3">
              <Avatar :src="owner.avatar" :name="owner.name" size="lg" />
              <div class="min-w-0">
                <p class="font-medium text-heading">{{ owner.name }}</p>
                <p class="text-xs text-muted">{{ t(`personRole.${owner.role}`) }}</p>
                <p class="mt-1 truncate text-xs text-muted">{{ owner.email }}</p>
                <p class="text-xs text-muted">{{ owner.phone }}</p>
              </div>
            </div>
            <p v-else class="mt-3 text-sm text-muted">{{ t('common.none') }}</p>
          </div>

          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <h3 class="text-sm font-semibold tracking-wider text-muted uppercase">{{ t('unitDetail.residentsTitle') }}</h3>
            <p v-if="residents.length === 0" class="mt-3 text-sm text-muted">{{ t('unitDetail.residentsEmpty') }}</p>
            <ul v-else class="mt-4 space-y-3">
              <li v-for="person in residents" :key="person.id" class="flex items-center gap-3">
                <Avatar :src="person.avatar" :name="person.name" size="sm" />
                <div class="min-w-0">
                  <p class="text-sm font-medium text-heading">{{ person.name }}</p>
                  <p class="truncate text-xs text-muted">{{ t(`personRole.${person.role}`) }} · {{ person.phone }}</p>
                </div>
              </li>
            </ul>
          </div>

          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <h3 class="text-sm font-semibold tracking-wider text-muted uppercase">{{ t('unitDetail.vehiclesTitle') }}</h3>
            <p v-if="unit.vehicles.length === 0" class="mt-3 text-sm text-muted">{{ t('unitDetail.vehiclesEmpty') }}</p>
            <template v-else>
              <div class="mt-4 flex items-center justify-between gap-3 text-xs text-muted">
                <span>{{ t('unitDetail.model') }}</span>
                <span>{{ t('unitDetail.plate') }}</span>
              </div>
              <ul class="mt-2 space-y-2">
                <li v-for="v in unit.vehicles" :key="v.plate" class="flex items-center justify-between gap-3 text-sm">
                  <span class="flex items-center gap-2 text-body">
                    <IconBase name="car" :size="16" class-name="text-muted" />
                    {{ v.model }}
                  </span>
                  <span class="rounded-lg border border-themed px-2 py-0.5 font-mono text-xs text-heading">{{ v.plate }}</span>
                </li>
              </ul>
            </template>
          </div>

          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <h3 class="text-sm font-semibold tracking-wider text-muted uppercase">{{ t('unitDetail.petsTitle') }}</h3>
            <p v-if="unit.pets.length === 0" class="mt-3 text-sm text-muted">{{ t('unitDetail.petsEmpty') }}</p>
            <ul v-else class="mt-4 space-y-2">
              <li v-for="p in unit.pets" :key="p.name" class="flex items-center gap-2 text-sm text-body">
                <IconBase name="paw" :size="16" class-name="text-muted" />
                {{ p.name }}
                <span class="text-xs text-muted">{{ t(`pet.${p.kind}`) }}</span>
              </li>
            </ul>
          </div>
        </div>

        <!-- ---------------- Cotas ---------------- -->
        <div v-else-if="index === 1" class="space-y-5">
          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm">
            <h3 class="text-sm font-semibold text-heading">{{ t('unitDetail.delinquencyTitle') }}</h3>
            <template v-if="arrears && arrears.overdue > 0">
              <p class="mt-2 text-title-sm font-bold text-error-500">{{ arrears.rate.toFixed(1) }}%</p>
              <p class="mt-1 text-sm text-muted">{{ t('unitDetail.delinquencyRate', { rate: arrears.rate.toFixed(1) }) }}</p>
            </template>
            <p v-else class="mt-2 text-sm text-muted">{{ t('unitDetail.delinquencyNone') }}</p>
            <dl class="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
              <div
                v-for="item in [
                  { label: t('dues.issued'), value: arrears?.issued ?? 0 },
                  { label: t('dues.collected'), value: arrears?.paid ?? 0 },
                  { label: t('dues.openValue'), value: arrears?.open ?? 0 },
                  { label: t('dues.overdueValue'), value: arrears?.overdue ?? 0 },
                  { label: t('dues.agreementValue'), value: arrears?.agreement ?? 0 },
                ]"
                :key="item.label"
                class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60"
              >
                <dt class="text-xs text-muted">{{ item.label }}</dt>
                <dd class="mt-1 font-mono text-sm font-medium text-heading">{{ money(item.value) }}</dd>
              </div>
            </dl>
          </div>

          <div v-if="unitDues.length === 0" class="surface-card rounded-2xl border">
            <EmptyState icon="receipt" :title="t('unitDetail.duesEmpty')" />
          </div>
          <div v-else class="surface-card overflow-hidden rounded-2xl border shadow-theme-sm">
            <div class="overflow-x-auto">
              <table class="w-full min-w-[560px] text-left text-sm">
                <thead>
                  <tr class="border-b border-themed">
                    <th class="px-5 py-3 font-medium text-muted">{{ t('dues.competence') }}</th>
                    <th class="px-5 py-3 text-right font-medium text-muted">{{ t('dues.ordinary') }}</th>
                    <th class="px-5 py-3 text-right font-medium text-muted">{{ t('dues.reserveFund') }}</th>
                    <th class="px-5 py-3 text-right font-medium text-muted">{{ t('common.total') }}</th>
                    <th class="px-5 py-3 font-medium text-muted">{{ t('dues.dueAt') }}</th>
                    <th class="px-5 py-3 font-medium text-muted">{{ t('common.status') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="due in unitDues" :key="due.id" class="border-b border-themed last:border-0">
                    <td class="px-5 py-3 font-medium text-heading">{{ competenceMonth(due.competence, locale) }}</td>
                    <td class="px-5 py-3 text-right font-mono text-muted">{{ money(due.ordinary) }}</td>
                    <td class="px-5 py-3 text-right font-mono text-muted">{{ money(due.reserveFund) }}</td>
                    <td class="px-5 py-3 text-right font-mono font-medium text-heading">{{ money(due.total) }}</td>
                    <td class="px-5 py-3 text-muted">{{ formatDate(due.dueAt, locale) }}</td>
                    <td class="px-5 py-3"><DuePill :status="dueStatus(due, NOW)" /></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- ---------------- Reservas ---------------- -->
        <div v-else-if="index === 2">
          <div v-if="unitBookings.length === 0" class="surface-card rounded-2xl border">
            <EmptyState icon="calendar" :title="t('unitDetail.bookingsEmpty')" :description="t('unitDetail.bookingsEmptyDesc')" />
          </div>
          <ul v-else class="surface-card divide-y divide-themed rounded-2xl border shadow-theme-sm">
            <li v-for="booking in unitBookings" :key="booking.id" class="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div class="min-w-0">
                <p class="text-sm font-medium text-heading">
                  {{ areaById(condo.areas, booking.areaId) ? t(`areas.items.${areaById(condo.areas, booking.areaId)!.slug}.name`) : '—' }}
                </p>
                <p class="mt-0.5 text-xs text-muted">
                  {{ formatDate(booking.date, locale) }} ·
                  {{ t('bookings.hours', { start: booking.startHour, end: booking.endHour }) }}
                </p>
                <p v-if="booking.note" class="mt-0.5 text-xs text-muted">
                  <SeededText :text="booking.note" scope="bookings.notes" fallback="" />
                </p>
              </div>
              <div class="flex items-center gap-3">
                <span class="font-mono text-sm text-heading">{{ booking.fee > 0 ? money(booking.fee) : t('bookings.free') }}</span>
                <BookingPill :status="booking.status" />
              </div>
            </li>
          </ul>
        </div>

        <!-- ---------------- Ocorrências ---------------- -->
        <div v-else>
          <div v-if="unitTickets.length === 0" class="surface-card rounded-2xl border">
            <EmptyState icon="wrench" :title="t('unitDetail.ticketsEmpty')" :description="t('unitDetail.ticketsEmptyDesc')" />
          </div>
          <ul v-else class="surface-card divide-y divide-themed rounded-2xl border shadow-theme-sm">
            <li v-for="ticket in unitTickets" :key="ticket.id" class="px-5 py-3">
              <div class="flex flex-wrap items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="text-sm font-medium text-heading">{{ ticket.title }}</p>
                  <p class="mt-0.5 text-xs text-muted">{{ t(`ticketKind.${ticket.kind}`) }} · {{ formatDate(ticket.openedAt, locale) }}</p>
                </div>
                <div class="flex items-center gap-2">
                  <PriorityPill :priority="ticket.priority" />
                  <TicketPill :status="ticket.status" />
                </div>
              </div>
              <p :class="`mt-1.5 text-xs ${ticketLateDays(ticket, NOW) > 0 ? 'text-error-500' : 'text-muted'}`">
                {{
                  ticketLateDays(ticket, NOW) > 0
                    ? t('tickets.lateBy', { count: ticketLateDays(ticket, NOW) }, ticketLateDays(ticket, NOW))
                    : t('tickets.dueAt', { date: formatDate(ticket.dueAt, locale) })
                }}
              </p>
            </li>
          </ul>
        </div>
      </template>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useCondoStore } from '@/stores/condo'
import {
  bookingsOfUnit,
  delinquency,
  dueStatus,
  duesOfUnit,
  areaById,
  ownerOf,
  residentsOf,
  ticketLateDays,
  ticketsOfUnit,
  unitById,
} from '@/data/query'
import { NOW } from '@/lib/clock'
import { formatCurrency, formatDate } from '@/lib/format'
import { competenceMonth, floorKey, fractionPercent } from '@/lib/condo'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import Avatar from '@/components/ui/Avatar.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import IconBase from '@/components/ui/IconBase.vue'
import BookingPill from '@/components/cd/BookingPill.vue'
import DuePill from '@/components/cd/DuePill.vue'
import PriorityPill from '@/components/cd/PriorityPill.vue'
import TicketPill from '@/components/cd/TicketPill.vue'
import SeededText from '@/components/cd/SeededText.vue'

const { t, locale } = useI18n()
const route = useRoute()
const unitId = computed(() => Number(route.params.id))

const condo = useCondoStore()

const unit = computed(() => unitById(condo.units, unitId.value))
const tab = ref(0)

usePageTitle(() => (unit.value ? unit.value.code : t('unitDetail.notFound')))

const money = (v: number) => formatCurrency(v, locale.value)

const unitDues = computed(() => (unit.value ? duesOfUnit(condo.dues, unit.value.id) : []))
const unitBookings = computed(() => (unit.value ? bookingsOfUnit(condo.bookings, unit.value.id) : []))
const unitTickets = computed(() => (unit.value ? ticketsOfUnit(condo.tickets, unit.value.id) : []))
const arrears = computed(() => (unit.value ? delinquency(condo.dues, { unitId: unit.value.id }, NOW) : null))

const owner = computed(() => (unit.value ? ownerOf(unit.value, condo.people) : undefined))
const residents = computed(() => (unit.value ? residentsOf(unit.value, condo.people) : []))
const floor = computed(() => floorKey(unit.value?.floor ?? 0))

const tabs = computed(() => [
  { label: t('unitDetail.tabProfile'), icon: 'user' },
  { label: t('unitDetail.tabDues'), icon: 'receipt' },
  { label: t('unitDetail.tabBookings'), icon: 'calendar' },
  { label: t('unitDetail.tabTickets'), icon: 'wrench' },
])
</script>
