<template>
  <AuthShell :title="t('auth.loginTitle')" :subtitle="t('auth.loginSubtitle')">
    <template #footer>
      {{ t('auth.noAccount') }}
      <RouterLink to="/registro" class="font-medium text-brand-500 hover:text-brand-600">
        {{ t('auth.registerCta') }}
      </RouterLink>
    </template>

    <div class="mb-6 rounded-xl border border-brand-100 bg-brand-25 p-4 dark:border-brand-500/25 dark:bg-brand-500/10">
      <p class="text-xs font-semibold text-heading">{{ t('auth.demoTitle') }}</p>
      <p class="mt-1 font-mono text-xs text-body">{{ DEMO_CREDENTIALS.email }}</p>
      <p class="font-mono text-xs text-body">{{ DEMO_CREDENTIALS.password }}</p>
      <p class="mt-1.5 text-xs text-muted">{{ t('auth.demoHint') }}</p>
    </div>

    <form class="space-y-5" @submit="onSubmit">
      <FormField name="email" :label="t('auth.email')" type="email" autocomplete="username" />

      <div class="relative">
        <FormField
          name="password"
          :label="t('auth.password')"
          :type="showPassword ? 'text' : 'password'"
          autocomplete="current-password"
        />
        <button
          type="button"
          class="absolute top-9 right-3 text-muted transition hover:text-heading"
          :aria-label="t('auth.password')"
          @click="showPassword = !showPassword"
        >
          <IconBase :name="showPassword ? 'eye-off' : 'eye'" :size="18" />
        </button>
      </div>

      <div class="flex items-center justify-between gap-3">
        <FormField name="remember" as="checkbox" :label="t('auth.remember')" />
        <a href="#" class="text-sm text-brand-500 hover:text-brand-600" @click.prevent>{{ t('auth.forgot') }}</a>
      </div>

      <button
        type="submit"
        :disabled="isSubmitting"
        class="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
      >
        <IconBase name="log-in" :size="16" />
        {{ isSubmitting ? t('auth.loggingIn') : t('auth.loginCta') }}
      </button>
    </form>
  </AuthShell>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/yup'
import * as Yup from 'yup'
import { usePageTitle } from '@/composables/usePageTitle'
import { useAuthStore, DEMO_CREDENTIALS } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import IconBase from '@/components/ui/IconBase.vue'
import FormField from '@/components/ui/FormField.vue'
import AuthShell from '@/components/layout/AuthShell.vue'

const { t } = useI18n()
usePageTitle(() => t('auth.loginTitle'))

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const ui = useUiStore()

const showPassword = ref(false)

const schema = computed(() =>
  toTypedSchema(
    Yup.object({
      email: Yup.string().email(t('validation.email')).required(t('validation.required')),
      password: Yup.string()
        .min(4, t('validation.min', { count: 4 }, 4))
        .required(t('validation.required')),
      remember: Yup.boolean(),
    })
  )
)

const { handleSubmit, isSubmitting } = useForm({
  validationSchema: schema,
  initialValues: { email: DEMO_CREDENTIALS.email, password: DEMO_CREDENTIALS.password, remember: true },
})

const onSubmit = handleSubmit(async (values) => {
  const ok = await auth.login(values.email, values.password)
  if (ok) {
    ui.notifySuccess(t('auth.loginSuccess'))
    const redirect = route.query.redirect
    router.replace(typeof redirect === 'string' && redirect ? redirect : '/app')
  } else {
    ui.notifyError(t('auth.loginError'))
  }
})
</script>
