<template>{{ display }}</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { seededToken } from '@/lib/condo'

/**
 * Texto de exemplo chega como `#chave` e é traduzido; o que o síndico digita
 * aparece exatamente como digitou.
 */
const props = withDefaults(
  defineProps<{
    text: string
    /** Prefixo do namespace i18n dos textos semeados. */
    scope: 'bookings.notes' | 'tickets.log'
    fallback?: string
  }>(),
  { fallback: '—' }
)

const { t } = useI18n()

const display = computed(() => {
  if (!props.text) return props.fallback
  const token = seededToken(props.text)
  return token ? t(`${props.scope}.${token}`) : props.text
})
</script>
