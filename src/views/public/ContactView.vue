<template>
  <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
    <header class="max-w-2xl">
      <h1 class="text-title-sm font-bold text-heading sm:text-title-md">{{ t('contact.title') }}</h1>
      <p class="mt-3 text-sm text-muted sm:text-base">{{ t('contact.subtitle') }}</p>
    </header>

    <div class="mt-10 grid gap-8 lg:grid-cols-3">
      <div class="lg:col-span-2">
        <div class="surface-card rounded-2xl border p-6 shadow-theme-sm md:p-8">
          <h2 class="text-lg font-semibold text-heading">{{ t('contact.formTitle') }}</h2>

          <form class="mt-6 space-y-5" @submit="onSubmit">
            <div class="grid gap-5 sm:grid-cols-2">
              <FormField name="name" :label="t('contact.name')" autocomplete="name" />
              <FormField name="email" :label="t('contact.email')" type="email" autocomplete="email" />
              <FormField name="phone" :label="t('contact.phone')" autocomplete="tel" />
              <FormField name="unit" :label="t('contact.unit')" :placeholder="t('contact.unitPlaceholder')" />
            </div>

            <FormField name="subject" as="select" :label="t('contact.subject')">
              <option v-for="s in SUBJECTS" :key="s" :value="s">{{ t(`contact.subjects.${s}`) }}</option>
            </FormField>

            <FormField name="message" as="textarea" :label="t('contact.message')" :rows="5" />

            <FormField name="accept" as="checkbox" :label="t('auth.terms')" />

            <button
              type="submit"
              :disabled="isSubmitting"
              class="focus-ring inline-flex h-11 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
            >
              <IconBase name="send" :size="16" />
              {{ isSubmitting ? t('contact.sending') : t('contact.send') }}
            </button>
          </form>
        </div>
      </div>

      <aside class="space-y-6">
        <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <h2 class="text-sm font-semibold tracking-wider text-muted uppercase">{{ t('contact.channelsTitle') }}</h2>
          <ul class="mt-4 space-y-5">
            <li v-for="channel in CHANNELS" :key="channel" class="flex gap-3">
              <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase :name="CHANNEL_ICON[channel]" :size="18" />
              </span>
              <div>
                <p class="text-sm font-medium text-heading">{{ t(`contact.channels.${channel}.name`) }}</p>
                <p class="mt-0.5 text-xs text-muted">{{ t(`contact.channels.${channel}.desc`) }}</p>
              </div>
            </li>
          </ul>
        </div>

        <div class="surface-card rounded-2xl border p-6 shadow-theme-sm">
          <h2 class="text-sm font-semibold tracking-wider text-muted uppercase">{{ t('contact.addressTitle') }}</h2>
          <p class="mt-3 text-sm font-medium text-heading">{{ condo.settings.name }}</p>
          <p class="mt-1 text-sm text-muted">{{ condo.settings.address }}</p>
          <p class="text-sm text-muted">{{ condo.settings.city }}</p>
          <p class="mt-3 text-xs text-muted">{{ condo.settings.cnpj }}</p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as Yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useUiStore } from '@/stores/ui'
import { useCondoStore } from '@/stores/condo'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'

const CHANNELS = ['office', 'concierge', 'emergency'] as const
const CHANNEL_ICON: Record<string, string> = {
  office: 'briefcase',
  concierge: 'door',
  emergency: 'alert-triangle',
}
const SUBJECTS = ['financial', 'booking', 'maintenance', 'security', 'other'] as const

const { t } = useI18n()
usePageTitle(() => t('contact.title'))

const ui = useUiStore()
const condo = useCondoStore()

const schema = computed(() =>
  toTypedSchema(
    Yup.object({
      name: Yup.string()
        .min(3, t('validation.min', { count: 3 }, 3))
        .required(t('validation.required')),
      email: Yup.string().email(t('validation.email')).required(t('validation.required')),
      phone: Yup.string().min(8, t('validation.phone')).required(t('validation.required')),
      unit: Yup.string().required(t('validation.required')),
      subject: Yup.string().required(t('validation.required')),
      message: Yup.string()
        .min(15, t('validation.min', { count: 15 }, 15))
        .required(t('validation.required')),
      accept: Yup.boolean().oneOf([true], t('validation.accept')),
    })
  )
)

const { handleSubmit, isSubmitting, resetForm } = useForm({
  validationSchema: schema,
  initialValues: { name: '', email: '', phone: '', unit: '', subject: 'financial', message: '', accept: false },
})

const onSubmit = handleSubmit(async () => {
  await new Promise((r) => setTimeout(r, 500))
  ui.notifySuccess(t('contact.success'))
  resetForm()
})
</script>
