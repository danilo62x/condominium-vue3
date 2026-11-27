<template>
  <AuthShell :title="t('auth.registerTitle')" :subtitle="t('auth.registerSubtitle')">
    <template #footer>
      {{ t('auth.hasAccount') }}
      <RouterLink to="/login" class="font-medium text-brand-500 hover:text-brand-600">
        {{ t('auth.loginLink') }}
      </RouterLink>
    </template>

    <form class="space-y-5" @submit="onSubmit">
      <FormField name="name" :label="t('auth.name')" autocomplete="name" />
      <FormField name="email" :label="t('auth.email')" type="email" autocomplete="username" />
      <FormField name="organization" :label="t('auth.organization')" />
      <FormField name="password" :label="t('auth.password')" type="password" autocomplete="new-password" />
      <FormField name="accept" as="checkbox" :label="t('auth.terms')" />

      <button
        type="submit"
        :disabled="isSubmitting"
        class="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        <IconBase name="user-check" :size="16" />
        {{ isSubmitting ? t('auth.loggingIn') : t('auth.registerCta') }}
      </button>
    </form>
  </AuthShell>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as Yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'
import AuthShell from '@/components/layout/AuthShell.vue'

const { t } = useI18n()
usePageTitle(() => t('auth.registerTitle'))

const router = useRouter()
const auth = useAuthStore()
const ui = useUiStore()

const schema = computed(() =>
  toTypedSchema(
    Yup.object({
      name: Yup.string()
        .min(3, t('validation.min', { count: 3 }, 3))
        .required(t('validation.required')),
      email: Yup.string().email(t('validation.email')).required(t('validation.required')),
      organization: Yup.string().required(t('validation.required')),
      password: Yup.string()
        .min(6, t('validation.min', { count: 6 }, 6))
        .required(t('validation.required')),
      accept: Yup.boolean().oneOf([true], t('validation.accept')),
    })
  )
)

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: schema,
  initialValues: { name: '', email: '', organization: '', password: '', accept: false },
})

const onSubmit = handleSubmit(async (values) => {
  const ok = await auth.register(values.name, values.email, values.password)
  if (ok) {
    ui.notifySuccess(t('auth.registerSuccess'))
    router.replace('/app')
  } else {
    ui.notifyError(t('auth.loginError'))
  }
})
</script>
