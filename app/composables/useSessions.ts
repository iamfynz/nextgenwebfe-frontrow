import type { SessionDetails } from '~/types/conference'

/** Chronologisch: erst Konferenztag, dann Startzeit (beides ISO-Strings, also als Text vergleichbar). */
const byStart = (a: SessionDetails, b: SessionDetails) =>
  `${a.day}${a.startTime}`.localeCompare(`${b.day}${b.startTime}`)

/**
 * Domänenschicht für Sessions.
 * Bezieht die Rohdaten ausschließlich aus useConferenceData und stellt
 * fertig verknüpfte Session-Daten für Seiten und Komponenten bereit.
 */
export async function useSessions() {
  const {
    sessions,
    getTrack,
    getRoom,
    speakersForSession,
    status,
    error,
    refresh,
  } = await useConferenceData()

  const sessionDetails = computed<SessionDetails[]>(() =>
    sessions.value.map(session => ({
      ...session,
      track: getTrack(session.trackId),
      room: getRoom(session.roomId),
      speakers: speakersForSession(session),
    })),
  )

  const sessionDetailsById = computed(() =>
    new Map(sessionDetails.value.map(session => [session.id, session])),
  )

  const getSession = (id: string) => sessionDetailsById.value.get(id)

  /**
   * Löst IDs zu Sessions auf und sortiert sie chronologisch. Unbekannte IDs fallen weg.
   * Einzige Stelle für diese Reihenfolge (Speaker-Profil, „Mein Programm").
   */
  const getSessionsSorted = (ids: readonly string[]): SessionDetails[] =>
    ids.map(getSession).filter(session => session !== undefined).sort(byStart)

  return {
    sessions: sessionDetails,
    getSession,
    getSessionsSorted,
    status,
    error,
    refresh,
  }
}
