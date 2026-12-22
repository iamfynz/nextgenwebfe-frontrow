<script setup lang="ts">
/**
 * Layout-Layer: Umschalter hell/dunkel im Header.
 * Ein Schalter mit festem Namen und `aria-pressed`, damit Screenreader „Dunkles Design,
 * gedrückt / nicht gedrückt" ansagen. Bis zur Rehydration deaktiviert, damit SSR-HTML und
 * erster Client-Render identisch sind (gleiches Muster wie ProgramToggle).
 */
const { isDark, isHydrated, toggle } = useTheme()
</script>

<template>
  <BaseButton
    variant="secondary"
    :disabled="!isHydrated"
    :aria-pressed="isDark"
    @click="toggle()"
  >
    <span aria-hidden="true">{{ isDark ? '☾' : '☀' }}</span>
    Dunkles Design
  </BaseButton>
</template>
