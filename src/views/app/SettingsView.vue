<template>
  <div>
    <PageHeader :title="t('settings.title')" :subtitle="t('settings.subtitle')" />

    <Tabs v-model="tab" :tabs="tabs">
      <template #default="{ index }">
        <!-- ---------------- Perfil ---------------- -->
        <div v-if="index === 0" class="surface-card max-w-2xl rounded-2xl border p-5 shadow-theme-sm md:p-6">
          <h3 class="text-base font-semibold text-heading">{{ t('settings.profileTitle') }}</h3>
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.profileName') }}</span>
              <input v-model="profile.name" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.profileEmail') }}</span>
              <input v-model="profile.email" type="email" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.profileRole') }}</span>
              <input v-model="profile.role" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
          </div>
          <button
            type="button"
            class="focus-ring mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="saveProfile"
          >
            <IconBase name="check" :size="16" />
            {{ t('common.save') }}
          </button>
        </div>

        <!-- ---------------- Condomínio ---------------- -->
        <div v-else-if="index === 1" class="surface-card max-w-2xl rounded-2xl border p-5 shadow-theme-sm md:p-6">
          <h3 class="text-base font-semibold text-heading">{{ t('settings.condoTitle') }}</h3>
          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.condoName') }}</span>
              <input v-model="condoForm.name" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.condoCnpj') }}</span>
              <input v-model="condoForm.cnpj" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.condoAddress') }}</span>
              <input v-model="condoForm.address" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.condoCity') }}</span>
              <input v-model="condoForm.city" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
          </div>
          <button
            type="button"
            class="focus-ring mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="saveCondo"
          >
            <IconBase name="check" :size="16" />
            {{ t('common.save') }}
          </button>
        </div>

        <!-- ---------------- Áreas ---------------- -->
        <div v-else-if="index === 2">
          <h3 class="text-base font-semibold text-heading">{{ t('settings.areasTitle') }}</h3>
          <p class="mt-1 text-sm text-muted">{{ t('settings.areasSubtitle') }}</p>

          <div class="mt-5 grid gap-4 md:grid-cols-2">
            <div v-for="area in condo.areas" :key="area.id" class="surface-card rounded-2xl border p-5 shadow-theme-sm">
              <div class="flex items-center gap-3">
                <span class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase :name="AREA_ICON[area.slug] ?? 'calendar'" :size="18" />
                </span>
                <h4 class="text-sm font-semibold text-heading">{{ t(`areas.items.${area.slug}.name`) }}</h4>
              </div>

              <dl class="mt-4 grid grid-cols-2 gap-3 text-xs">
                <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
                  <dt class="text-muted">{{ t('settings.areaCapacity') }}</dt>
                  <dd class="mt-1 font-medium text-heading">{{ area.capacity }}</dd>
                </div>
                <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
                  <dt class="text-muted">{{ t('settings.areaFee') }}</dt>
                  <dd class="mt-1 font-medium text-heading">{{ area.feeAmount > 0 ? money(area.feeAmount) : t('areas.free') }}</dd>
                </div>
                <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
                  <dt class="text-muted">{{ t('settings.areaMinHours') }}</dt>
                  <dd class="mt-1 font-medium text-heading">{{ t('areas.minHours', { count: area.minHours }, area.minHours) }}</dd>
                </div>
                <div class="rounded-xl bg-gray-50 p-3 dark:bg-gray-800/60">
                  <dt class="text-muted">{{ t('settings.areaMaxPerMonth') }}</dt>
                  <dd class="mt-1 font-medium text-heading">{{ t('areas.maxPerMonth', { count: area.maxPerMonth }, area.maxPerMonth) }}</dd>
                </div>
              </dl>

              <p class="mt-3 text-xs text-muted">{{ t('areas.openHours', { open: area.openHour, close: area.closeHour }) }}</p>

              <ul class="mt-3 space-y-1 text-xs text-muted">
                <li v-for="rule in area.rules" :key="rule" class="flex items-start gap-2">
                  <IconBase name="check" :size="12" class-name="mt-0.5 shrink-0 text-success-500" />
                  {{ t(`areas.rules.${rule}`) }}
                </li>
              </ul>
            </div>
          </div>
        </div>

        <!-- ---------------- Taxas ---------------- -->
        <div v-else-if="index === 3" class="surface-card max-w-2xl rounded-2xl border p-5 shadow-theme-sm md:p-6">
          <h3 class="text-base font-semibold text-heading">{{ t('settings.feesTitle') }}</h3>
          <p class="mt-1 text-sm text-muted">{{ t('settings.feesSubtitle') }}</p>

          <div class="mt-5 grid gap-4 sm:grid-cols-2">
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.reserveFundPercent') }}</span>
              <input v-model="fees.reserveFundPercent" type="number" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.finePercent') }}</span>
              <input v-model="fees.finePercent" type="number" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.monthlyInterestPercent') }}</span>
              <input v-model="fees.monthlyInterestPercent" type="number" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
            <label class="space-y-1.5">
              <span class="block text-sm font-medium text-heading">{{ t('settings.dueDay') }}</span>
              <input v-model="fees.dueDay" type="number" class="focus-ring w-full rounded-lg border border-themed bg-transparent px-3.5 py-2.5 text-sm text-body" />
            </label>
          </div>

          <p class="mt-5 flex items-start gap-2 rounded-lg bg-brand-50 px-3 py-2.5 text-xs text-brand-700 dark:bg-brand-500/15 dark:text-brand-400">
            <IconBase name="calculator" :size="15" class-name="mt-0.5 shrink-0" />
            {{ t('settings.feesPreview', { value: money(preview.base), days: preview.days, total: money(preview.total) }) }}
          </p>

          <button
            type="button"
            class="focus-ring mt-5 inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600"
            @click="saveFees"
          >
            <IconBase name="check" :size="16" />
            {{ t('common.save') }}
          </button>
        </div>

        <!-- ---------------- Aparência ---------------- -->
        <div v-else class="max-w-2xl space-y-5">
          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
            <h3 class="text-base font-semibold text-heading">{{ t('settings.appearanceTitle') }}</h3>

            <div class="mt-5 flex items-center justify-between gap-4">
              <div>
                <p class="text-sm font-medium text-heading">{{ t('settings.darkMode') }}</p>
                <p class="mt-0.5 text-xs text-muted">{{ t('settings.darkModeHint') }}</p>
              </div>
              <SwitchToggle :model-value="ui.darkMode" @update:model-value="ui.setDarkMode($event)" />
            </div>

            <div class="mt-6 border-t border-themed pt-5">
              <p class="text-sm font-medium text-heading">{{ t('settings.language') }}</p>
              <p class="mt-0.5 text-xs text-muted">{{ t('settings.languageHint') }}</p>
              <div class="mt-3 flex flex-wrap gap-2">
                <button
                  v-for="lang in LANGUAGES"
                  :key="lang.code"
                  type="button"
                  :class="`focus-ring inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition ${
                    locale === lang.code ? 'border-brand-500 bg-brand-500 text-white' : 'border-themed text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`"
                  @click="setLanguage(lang.code)"
                >
                  <span aria-hidden="true">{{ lang.flag }}</span>
                  {{ lang.label }}
                </button>
              </div>
            </div>
          </div>

          <div class="surface-card rounded-2xl border p-5 shadow-theme-sm md:p-6">
            <h3 class="text-base font-semibold text-heading">{{ t('settings.resetTitle') }}</h3>
            <p class="mt-1 text-sm text-muted">{{ t('settings.resetHint') }}</p>
            <button
              type="button"
              class="focus-ring mt-4 inline-flex h-10 items-center gap-2 rounded-lg border border-themed px-4 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              @click="onReset"
            >
              <IconBase name="refresh-cw" :size="16" />
              {{ t('settings.resetCta') }}
            </button>
          </div>
        </div>
      </template>
    </Tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useCondoStore } from '@/stores/condo'
import { useUiStore } from '@/stores/ui'
import { LANGUAGES, setLanguage } from '@/i18n'
import { formatCurrency } from '@/lib/format'
import { AREA_ICON } from '@/lib/condo'
import PageHeader from '@/components/app/PageHeader.vue'
import Tabs from '@/components/ui/Tabs.vue'
import SwitchToggle from '@/components/ui/SwitchToggle.vue'
import IconBase from '@/components/ui/IconBase.vue'

const { t, locale } = useI18n()
usePageTitle(() => t('settings.title'))

const auth = useAuthStore()
const condo = useCondoStore()
const ui = useUiStore()

const tab = ref(0)
const tabs = computed(() => [
  { label: t('settings.tabProfile'), icon: 'user' },
  { label: t('settings.tabCondo'), icon: 'building' },
  { label: t('settings.tabAreas'), icon: 'layers' },
  { label: t('settings.tabFees'), icon: 'percent' },
  { label: t('settings.tabAppearance'), icon: 'sun' },
])

const profile = reactive({
  name: auth.user?.name ?? '',
  email: auth.user?.email ?? '',
  role: auth.user?.role ?? '',
})

const condoForm = reactive({
  name: condo.settings.name,
  cnpj: condo.settings.cnpj,
  address: condo.settings.address,
  city: condo.settings.city,
})

const fees = reactive({
  reserveFundPercent: String(condo.settings.reserveFundPercent),
  finePercent: String(condo.settings.finePercent),
  monthlyInterestPercent: String(condo.settings.monthlyInterestPercent),
  dueDay: String(condo.settings.dueDay),
})

const money = (v: number) => formatCurrency(v, locale.value)

/** Prévia da cobrança com os parâmetros digitados — 30 dias de atraso. */
const preview = computed(() => {
  const base = 1450
  const days = 30
  const fine = (base * Number(fees.finePercent || 0)) / 100
  const interest = (base * (Number(fees.monthlyInterestPercent || 0) / 30) * days) / 100
  return { base, days, total: Math.round((base + fine + interest) * 100) / 100 }
})

function saveProfile() {
  auth.updateProfile(profile)
  ui.notifySuccess(t('settings.profileSaved'))
}

function saveCondo() {
  condo.updateSettings(condoForm)
  ui.notifySuccess(t('settings.condoSaved'))
}

function saveFees() {
  condo.updateSettings({
    reserveFundPercent: Number(fees.reserveFundPercent) || 0,
    finePercent: Number(fees.finePercent) || 0,
    monthlyInterestPercent: Number(fees.monthlyInterestPercent) || 0,
    dueDay: Number(fees.dueDay) || 10,
  })
  ui.notifySuccess(t('settings.feesSaved'))
}

function onReset() {
  condo.resetDemo()
  ui.notifySuccess(t('settings.resetDone'))
}
</script>
