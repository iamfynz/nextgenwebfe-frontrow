import type { Session } from '~/types/conference'

/**
 * Einzige Stelle, die Sessions chronologisch ordnet: zuerst nach Tag, dann nach Startzeit.
 * ISO-Tag (YYYY-MM-DD) und Uhrzeit (HH:MM) sortieren als Zeichenkette bereits korrekt.
 * Vergleichsfunktion für `.sort()` bzw. `.toSorted()`.
 */
export function compareSessionsBySchedule(
  a: Pick<Session, 'day' | 'startTime'>,
  b: Pick<Session, 'day' | 'startTime'>,
) {
  return a.day.localeCompare(b.day) || a.startTime.localeCompare(b.startTime)
}
