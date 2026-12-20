/**
 * Theme (hell/dunkel): gemeinsame Konstanten für useTheme() und das Start-Skript im <head>.
 * Die Datei hat keine Nuxt-Abhängigkeit, weil nuxt.config.ts sie direkt importiert.
 */
export type Theme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'frontrow:theme:v1'
export const THEME_ATTRIBUTE = 'data-theme'

/**
 * Läuft im <head>, bevor der Browser zum ersten Mal zeichnet: gespeicherte Wahl, sonst die
 * Systemeinstellung, sonst hell. Ohne dieses Skript käme das Theme erst nach der Hydration an
 * und die Seite würde beim Laden kurz hell aufblitzen. Es setzt nur ein Attribut auf <html>,
 * das Vue nicht rendert; Server-HTML und erster Client-Render bleiben deshalb identisch.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}document.documentElement.setAttribute('${THEME_ATTRIBUTE}',t)}catch(e){}})()`
