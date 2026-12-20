<script setup lang="ts">
/**
 * Base-Layer: der eine Button der App.
 * - Ohne `to`: natives <button>, emittiert `click` (MouseEvent). `disabled` wirkt nativ.
 * - Mit `to`: NuxtLink in Button-Optik; `type` ist hier ohne Bedeutung.
 * - Mit `to` und `disabled`: wird als deaktivierter <button> gerendert. Ein NuxtLink lässt sich
 *   nicht zuverlässig stilllegen (RouterLink navigiert, bevor ein äußerer Handler eingreift).
 * Inhalt kommt ausschließlich über den Default-Slot. Icons als eigene Kinder
 * (z. B. <span aria-hidden="true">→</span>) bekommen über `gap` ihren Abstand.
 * Weitere Attribute (aria-*, class) fallen auf das gerenderte Root-Element durch.
 */
withDefaults(
  defineProps<{
    to?: string
    type?: 'button' | 'submit' | 'reset'
    variant?: 'primary' | 'secondary'
    disabled?: boolean
  }>(),
  {
    to: undefined,
    type: 'button',
    variant: 'primary',
    disabled: false,
  },
)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const baseClass
  = 'inline-flex items-center justify-center gap-inline rounded-button border px-button-x py-button-y text-small font-bold leading-4 transition '
    + 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-dark '
    + 'disabled:cursor-not-allowed disabled:opacity-50'

const variantClass = {
  primary: 'border-transparent bg-primary text-text-on-color hover:brightness-90 hover:text-text-on-color focus:text-text-on-color active:text-text-on-color visited:text-text-on-color',
  secondary: 'border-border-dark bg-transparent text-text-primary hover:bg-background-contrast hover:text-text-contrast-primary',
} as const
</script>

<template>
  <NuxtLink
    v-if="to && !disabled"
    :to="to"
    :class="[baseClass, variantClass[variant]]"
  >
    <slot />
  </NuxtLink>

  <button
    v-else
    :type="type"
    :disabled="disabled"
    :class="[baseClass, variantClass[variant]]"
    @click="emit('click', $event)"
  >
    <slot />
  </button>
</template>
