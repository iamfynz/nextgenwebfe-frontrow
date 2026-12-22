# FrontRow — Konferenz-Begleiter zur FrontendNow 2026

> FH-Projekt „Next Generation Web Frontends", Team FrontRow · Schritt 2: Rendering-Strategie & Kernfunktionen

FrontRow ist die Begleit-App zur fiktiven zweitägigen Konferenz **FrontendNow** (15.–16. 9. 2026, Wien):
Programm filtern, Speaker ansehen, eigenen Zeitplan („Mein Programm") zusammenstellen.
Funktionalität und Datensatz sind für alle Teams gleich, Branding ist unseres.

## Setup

Voraussetzung: Node 22.22.3+, 24.15+ oder 26+ (Vorgabe von Nuxt 4.6; lokal getestet mit Node 26, die GitHub Action läuft mit Node 24), npm.

```sh
npm install
npm run dev        # http://localhost:3000
```

Weitere Skripte:

```sh
npm run typecheck  # vue-tsc
npm run lint       # ESLint, bricht auch bei Warnungen ab (Qualitäts-Gate, siehe Tooling-Notizen)
npm run build      # Server-Build nach .output/
npm run preview    # Build lokal ausliefern (aus dem Projektroot starten, siehe unten)
npm run generate   # nicht der Zielpfad: seit Schritt 2 sind SSR-Routen dabei, siehe ADR Schritt 2
```

## Seiten und Rendering (Schritt 2)

Die Rendering-Strategie ist pro Anwendungsteil in der [Rendering-ADR](docs/schritt2/01-rendering-strategie-adr.md) begründet
und in `nuxt.config.ts` (`routeRules`) umgesetzt. Alles ohne Regel ist SSR.

| Route | Teil | Rendering | Warum (Kurzform) |
|---|---|---|---|
| `/programm` | B Übersicht + Filter | CSR | Filterzustand lebt nur im Browser; Hülle vom Server, Daten und Filter im Client |
| `/programm/[id]` | C Session-Detail | SSR | Geteilter Inhalt, muss bei Zeitplanänderung beim nächsten Aufruf aktuell sein |
| `/speakers`, `/speakers/[id]` | D Speaker | SSR | Session-Liste ist ein Join über dieselben Daten wie C; bewusste Abweichung von SSG |
| `/mein-programm` | E Mein Programm | CSR | Liest nur IDs aus `localStorage`, der Server kennt den Zustand nicht |

**SSR-Simulation.** Der Server liest `public/data/conference-data.json` bei jedem Request (Nitro-Route `/api/conference-data`,
fs-Treiber). Zum Ausprobieren: `npm run build && node .output/server/index.mjs` aus dem Projektroot starten, eine Session
in der JSON ändern, `/programm/s01` neu laden. Die Änderung ist ohne Build sichtbar. Der Pfad ist relativ zum
Arbeitsverzeichnis des Server-Prozesses, deshalb aus dem Projektroot starten.

**Mein Programm.** Persistiert werden nur Session-IDs unter `frontrow:my-program:v1` in `localStorage` (Konzept C).
Rehydration einmalig in `onMounted`, bis dahin sind die Merken-Buttons deaktiviert. Nach einem Reload bleibt die Auswahl erhalten.

## PWA und Offline (Schritt 3)

Die App ist installierbar und nach einem Online-Besuch offline nutzbar. Der Service Worker entsteht erst beim Build
(`app/service-worker/sw.ts` → `/sw.js`), im Dev-Server ist er nicht aktiv. Offline testen deshalb so:

```sh
npm run build
node .output/server/index.mjs   # aus dem Projektroot, http://localhost:3000
```

Dann in Chrome einmal laden, DevTools → Network → „Offline" und neu laden.

| Datentyp | Strategie |
|---|---|
| Nuxt-Bundles, CSS, Icons, Manifest | Precache (Cache First) |
| `/api/conference-data` | Stale While Revalidate, bei Installation vorgeladen |
| Seiten (HTML) | Network First mit 3 s Zeitlimit, sonst Cache, sonst App-Shell |
| Google Fonts | Cache First (Dateien), Stale While Revalidate (Stylesheet) |

Begründung: [Konzept](docs/schritt3/02-offline-strategie-konzept.md) und [Entscheidungsprotokoll](docs/schritt3/03-entscheidungsprotokoll.md).

## Stack

Nuxt 4 · Vue 3 · TypeScript · Tailwind CSS v4 · Workbox (über `@vite-pwa/nuxt`)

## Struktur

```
app/                      ← Quellcode (Nuxt-4-Konvention; entspricht /src der Abgabe)
├── assets/css/main.css   Tailwind-Einstieg (tokens werden hier importiert)
├── components/
│   ├── base/             Base/UI-Layer: BaseCard, BaseButton (button oder NuxtLink via `to`)
│   ├── layout/           AppHeader (Navigation + Zähler), ThemeToggle (hell/dunkel), AppFooter
│   ├── program/          ProgramToggle (Merken / Gemerkt)
│   ├── session/          SessionCard, SessionList, SessionFilter, SessionDetail*
│   └── speaker/          SpeakerCard, SpeakerDetailHero, SpeakerSessionList
├── composables/
│   ├── useConferenceData Datenschicht: laden, indizieren, joinen (einzige Ladestelle)
│   ├── useSessions       Domänenschicht: Sessions mit Track, Raum, Speakern aufgelöst
│   ├── useSpeakers       Domänenschicht: Speaker mit Sessions aufgelöst
│   ├── useSessionFilter  Headless-Filterlogik (Track, Tag, Level, UND-verknüpft)
│   ├── useMyProgram      Persönlicher State, localStorage, Rehydration
│   └── useTheme          Theme hell/dunkel: Stand ablesen, umschalten, speichern
├── plugins/              service-worker.client: registriert /sw.js (nur im Build)
├── service-worker/sw.ts  Service Worker mit den Caching-Regeln (Workbox)
├── pages/                index, programm/, programm/[id], speakers/, speakers/[id], mein-programm
├── utils/formatDay.ts
├── utils/theme.ts        Theme-Konstanten und Start-Skript für den <head>
└── types/conference.ts
server/api/conference-data.get.ts  liest den Datensatz pro Request (SSR-Simulation)
tokens/tokens.css
public/data/conference-data.json   geteilter, schreibgeschützter Datensatz
public/manifest.webmanifest        Web App Manifest
public/icons/                      App-Icons 192 und 512
docs/schritt1/                     Deliverables Schritt 1 (A–D), AI-LOG Schritt 1
docs/schritt2/                     Rendering-ADR, AI-LOGs
docs/schritt3/                     PWA-Setup, Offline-Konzept, Entscheidungsprotokoll, AI-LOGs
```

## Dokumente

| | Dokument |
|---|---|
| Schritt 1 A | [Branding-Konzept & Design Tokens](docs/schritt1/01-branding-design-tokens.md) |
| Schritt 1 B | [ADR Komponenten- & Ordnerstruktur](docs/schritt1/02-architektur-adr.md) |
| Schritt 1 C | [State-Management-Konzept](docs/schritt1/03-state-management-konzept.md) |
| Schritt 1 D | [ADR Projekt-Setup](docs/schritt1/04-technologie-adr.md) |
| Schritt 1 | [AI-LOG Schritt 1 (Team)](docs/schritt1/AI-LOG.md) |
| Schritt 2 A | [ADR Rendering-Strategie](docs/schritt2/01-rendering-strategie-adr.md) |
| Schritt 2 F | [AI-LOG Windisch](docs/schritt2/AI-LOG-Windisch.md) · [AI-LOG Vogl](docs/schritt2/AI-LOG-Vogl.md) |
| Schritt 3 A | [PWA-Setup](docs/schritt3/01-pwa-setup.md) |
| Schritt 3 B | [Offline-Strategie: Konzept](docs/schritt3/02-offline-strategie-konzept.md) |
| Schritt 3 D | [Entscheidungsprotokoll](docs/schritt3/03-entscheidungsprotokoll.md) (beide unabhängigen Testdurchläufe abgeschlossen) |
| Schritt 3 E | [Verifikations-Nachweis](docs/schritt3/04-verifikations-nachweis.md) |
| Schritt 3 | [AI-LOG Windisch](docs/schritt3/AI-LOG-Windisch.md) · [AI-LOG Vogl](docs/schritt3/AI-LOG-Vogl.md) |
| Schritt 4 B | [`eslint.config.js`](eslint.config.js) · [`.github/workflows/lint.yml`](.github/workflows/lint.yml) · [`.husky/pre-commit`](.husky/pre-commit) |
| Schritt 4 C | [AI-LOG Windisch](docs/schritt4/AI-LOG-Windisch.md) · [AI-LOG Vogl](docs/schritt4/AI-LOG-Vogl.md) |
| Schritt 4 D | [AI-Reflexion](#ai-reflexion) |

## Aufgabenteilung Schritt 2

Die Angabe sieht Person 1 für B + D und Person 2 für C + E vor. Wir haben nach Arbeitsfortschritt aufgeteilt:
Andrea B (Übersicht + Filter) + C (Detailseiten), Markus D (Speaker) + E (Mein Programm) sowie die Laufzeit-Datenquelle.
ADR-Punkte entsprechend; Cross-Review und Klick-Test jeweils durch die andere Person. Begründung im [ADR-Nachtrag](docs/schritt2/01-rendering-strategie-adr.md#nachtrag-zur-umsetzung).

## Tooling-Notizen

- Qualitäts-Gate (Schritt 4): ESLint über `@nuxt/eslint`, Regeln in [`eslint.config.js`](eslint.config.js). Als Fehler gelten `any`, ungenutzte Variablen und unbenannte Zahlen außer -1, 0 und 1; Warnungen brechen `npm run lint` ebenfalls ab. Es blockt an zwei Stellen: lokal bricht der Husky-Hook [`.husky/pre-commit`](.husky/pre-commit) den Commit ab (wird bei `npm install` eingerichtet), auf GitHub ist der Check „ESLint und Typecheck" aus [`.github/workflows/lint.yml`](.github/workflows/lint.yml) Pflicht für `main`, auch für Admins. Änderungen kommen deshalb nur über Pull Requests nach `main`. Gemeinsam getestet am 2026-11-29 an Markus' Rechner: Ein Commit mit `export const probe: any = 1` wurde vom Hook mit `no-explicit-any` abgebrochen (`husky - pre-commit script failed (code 1)`), der Stand von `main` blieb unverändert. Die Einzeltests davor stehen im [AI-LOG Vogl](docs/schritt4/AI-LOG-Vogl.md) (Eintrag 2) und in Andreas Review zu [PR #10](https://github.com/iamfynz/nextgenwebfe-frontrow/pull/10).
- TypeScript ist auf 5.x gepinnt, weil `vue-tsc` TypeScript 7 noch nicht unterstützt.
- Science Gothic und Inter werden derzeit über Google Fonts geladen; der Service Worker cacht sie ab dem zweiten Seitenaufruf (Schritt 3). Lokales Hosting würde die Lücke beim ersten Aufruf schließen und ist noch offen.
- Dark Theme: Schalter „Dunkles Design" im Header. Ein Skript im `<head>` (`app/utils/theme.ts`) setzt `data-theme` vor dem ersten Zeichnen aus der gespeicherten Wahl, sonst aus der Systemeinstellung; die Farben kommen aus dem Dark-Block in `tokens/tokens.css`. Begründung in [Konzept C](docs/schritt1/03-state-management-konzept.md).
- Kein Pinia, kein VueUse: Begründung in [ADR D](docs/schritt1/04-technologie-adr.md) und [Konzept C](docs/schritt1/03-state-management-konzept.md).

## Konventionen

- Komponenten werden ohne Pfad-Präfix auto-importiert → Dateinamen projektweit eindeutig.
- `useConferenceData()`, `useSessions()`, `useSpeakers()` immer mit `await` in `<script setup>` aufrufen.
- Client-abhängige Logik (`localStorage`, `window`) nur hinter `import.meta.client` / `onMounted`.
- Rendering pro Route ausschließlich über `routeRules` in `nuxt.config.ts`, nicht in Komponenten.

## AI-Reflexion

### Andrea Windisch

**1. Was hat mich beim AI-Einsatz am meisten überrascht?**

Am meisten überrascht hat mich, wie schnell aus einer allgemeinen Anforderung wie „Tastaturnavigation für die Session-Liste“ ein konkreter Vorschlag für unsere Vue-Komponenten wurde. Codex fand die wiederverwendete Session-Liste, die Kartenaktionen und die Trefferanzeige auf der Programmseite. Trotzdem fiel mir beim Ausprobieren ein weiterer Punkt auf: Die Filterauswahl passte noch nicht zu der Tastenfolge, die ich beim Durchgehen der Seite erwartet hatte. Erst als ich den Ablauf mit Enter, Tab und Esc konkret beschrieben hatte, wurde daraus eine überprüfbare Anforderung. Der praktische Test hat damit den Umfang der Verbesserung mitbestimmt.

**2. Welchen AI-Vorschlag habe ich bewusst verändert und warum?**

Den ersten Zuschnitt des von Codex vorgeschlagenen Features habe ich nach meinem Test erweitert. Die erste Umsetzung konzentrierte sich auf den Wechsel zwischen Session-Karten und auf verständlichere Beschriftungen der Kartenaktionen. Auf der Programmseite komme ich aber zuerst zu den Filtern. Dort fehlte mir ein durchgängiger Ablauf mit der Tastatur. Ich habe deshalb vorgegeben, dass Enter den Filter öffnet, Tab durch die Optionen wechselt, Enter die Auswahl übernimmt und Esc den Filter schließt. Codex setzte dafür eine gemeinsame Komponente für Track, Konferenztag und Level um. Auslöser für die Änderung war mein eigenes Ausprobieren des Ablaufs.

**3. Wo würde ich künftig bewusst auf AI verzichten?**

Den abschließenden Tastaturtest für FrontRow würde ich selbst durchführen. Bei den Filtern möchte ich direkt beobachten, welches Element nach dem Öffnen den Fokus hat, ob ich die letzte Option wieder verlassen kann und wo ich nach Enter oder Esc lande. Ein erfolgreicher Build zeigt, dass die Anwendung kompiliert, liefert aber keinen Nachweis für diesen Ablauf. Bei der Beurteilung ist auch wichtig, ob ich ohne Maus erkenne, wo ich gerade bin und wie ich zum nächsten Filter komme. Das Ergebnis würde ich mit Browser und beobachtetem Verhalten selbst im AI-LOG festhalten.

### Markus Vogl

**1. Was hat mich beim AI-Einsatz am meisten überrascht?**

Ich arbeite schon lange stark AI-gestützt, deshalb hat mich in diesem Schritt wenig wirklich überrascht. Was mir nach wie vor am meisten bringt, sind Technik- und Architekturvergleiche: In sehr kurzer Zeit bekomme ich einen detaillierten Vergleich, der auf unser Projekt zugeschnitten ist. Beim Qualitäts-Gate war das ESLint gegen Biome, aufgeschlüsselt nach Unterstützung für Vue-Dateien, den drei geforderten Regeln, CI und Git-Hooks. In Schritt 3 lief es genauso bei der Frage, ob wir den handgeschriebenen Service Worker durch Workbox ersetzen. Überraschend ist für mich eher, wie selbstverständlich das geworden ist: Die Recherche ist nicht mehr der Aufwand, sondern der Einstieg in die Entscheidung.

**2. Welchen AI-Vorschlag habe ich bewusst verändert und warum?**

Für das Linter-Gate haben wir Biome als Alternative zu ESLint überlegt. Die erste Begründung von Claude Code gegen Biome, es prüfe die Templates in Vue-Dateien nicht, haben wir nicht ungeprüft übernommen, sondern einen Vergleich mit Belegen aus der aktuellen Doku angefordert. Der Check ergab, dass Biome Vue-Dateien inzwischen samt Template unterstützt, allerdings als experimentell gekennzeichnet, nur mit Opt-in und mit möglichen False Positives. Wir sind trotzdem bei ESLint geblieben, aber mit anderer Begründung: Ein Gate, das Commits blockt, soll in einem Projekt, das fast nur aus `.vue`-Dateien besteht, nicht auf experimenteller Unterstützung aufbauen.

**3. Wo würde ich künftig bewusst auf AI verzichten?**

Einen Bereich, in dem ich AI grundsätzlich nicht einsetzen würde, sehe ich ehrlich gesagt nicht. Die Frage ist für mich weniger das Ob als das Wie. In diesem Schritt hieß das konkret: Aussagen über Tools lasse ich mit der aktuellen Doku belegen, bevor sie eine Entscheidung tragen, wie beim Vergleich von ESLint und Biome. Verhalten im Browser lasse ich im gebauten Stand testen, statt nur den Diff zu lesen; so fiel im Cross-Review auf, dass sich die neuen Filter in WebKit nicht per Klick bedienen lassen. Und die Entscheidung bleibt bei uns: Ob ein Pull Request trotz offenem Befund gemerged wird, habe ich selbst abgewogen. Bewusst einsetzen heißt für mich prüfen und entscheiden, nicht ausschließen.

### Gemeinsame Schlussbemerkung

Wir stimmen darin überein, dass ein AI-Ergebnis erst zählt, wenn es am laufenden FrontRow geprüft ist: Andrea hat die Filter selbst mit der Tastatur durchprobiert, Markus hat Tool-Aussagen gegen die Doku und das Verhalten im gebauten Stand testen lassen. Unterschiedlich sehen wir, ob es Bereiche ohne AI geben soll: Andrea würde den abschließenden Tastaturtest bewusst selbst machen, Markus schließt keinen Bereich aus und achtet stattdessen darauf, wie er AI einsetzt.
