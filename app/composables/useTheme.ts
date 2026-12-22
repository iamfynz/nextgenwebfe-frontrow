/**
 * Darstellungs-Präferenz hell/dunkel (Konzept C, Nachtrag).
 * - Das Theme selbst setzt das Start-Skript im <head> (app/utils/theme.ts), noch vor dem ersten
 *   Zeichnen. Dieses Composable liest den Stand nach dem Mount nur ab und schaltet danach um.
 * - `useState`: app-weit geteilt und SSR-sicher, wie bei useMyProgram. Der Server kennt die Wahl
 *   nicht und rendert immer „light"; bis zur Rehydration ist `isHydrated === false`.
 * - Gespeichert wird nur eine ausdrückliche Wahl. Wer nie umschaltet, folgt der Systemeinstellung.
 * - Storage-Fehler (Quota, Private Mode) schlagen still fehl; das Theme gilt dann bis zum Neuladen.
 */
export function useTheme() {
  const theme = useState<Theme>('theme', () => 'light')
  const isHydrated = useState<boolean>('theme-hydrated', () => false)

  function hydrate() {
    if (!import.meta.client || isHydrated.value) return
    theme.value = document.documentElement.getAttribute(THEME_ATTRIBUTE) === 'dark' ? 'dark' : 'light'
    isHydrated.value = true
  }

  onMounted(hydrate)

  function set(next: Theme) {
    theme.value = next
    if (!import.meta.client) return
    document.documentElement.setAttribute(THEME_ATTRIBUTE, next)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    }
    catch {
      // Quota / Private Mode: still ignorieren, das Theme gilt bis zum Neuladen.
    }
  }

  const isDark = computed(() => theme.value === 'dark')

  function toggle() {
    set(isDark.value ? 'light' : 'dark')
  }

  return {
    theme: readonly(theme),
    isDark,
    isHydrated: readonly(isHydrated),
    set,
    toggle,
  }
}
