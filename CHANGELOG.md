# Changelog

Changes to the site itself, newest first. Posts are not listed here; they are their own record.
One dated entry per merged change, written in the [Keep a Changelog](https://keepachangelog.com/)
groups (Added, Changed, Fixed, Removed).

## Unreleased

### Added

- Posts whose text an LLM translated or improved say so beside the date (`llm: translated` or `llm: improved` in the frontmatter).
- Songs fall like meteors through the empty space on both sides of the home page: a flower-shaped video thumbnail, loaded from YouTube, with a glowing tail. Hovering or focusing one stops it and opens it into the whole card, a click opens the video, a button stops them all, reduced motion shows still cards, and windows under 1440px have none.
- Optional `slug` in series chapter frontmatter: it overrides the URL segment while the filename keeps setting the order, so a chapter can be renumbered without changing its published URL. Used to put Effective C++ chapters 06-08 in the book's order.
- Workstation-style `make preview` and `make preview-stop` targets in `Makefile`, serving `dist/` on loopback (`127.0.0.1:4342`) and binding Tailscale Serve slot `9442`.

### Changed

- The home page opens with the headline on a full-width stage, beside color buttons for the four palettes. The newest post is a player bar on its edge, and Tech, Journal, Life and Series are rows of record sleeves, each showing the post's cover or, when it has none, its date as the artwork. Posts in another language keep their language pill.
- Games and projects under Currently link to their official sites and repositories, on the home page as well. An entry can link single names inside its text with `links`.
- Currently is ordered by date: the page lists the most recently updated entry first, and home shows the newest of each section instead of the first by name.
- Use lists Winc as an editor in place of Visual Studio Code, and no longer lists agy or Google Gemini.
- New headline in all three languages, also used as the site description: "Head in the clouds, hands on the keys." The tagline ends in "(idealistic daydreamer)", as on the About page.
- The CV's summary leads with the trading work, and the spot price and Kafka-to-Redshift entries say what they changed.
- The CV's skills section says what I can do, each row backed by the experience above it, instead of listing technologies. English is stated as working proficiency, without the 2019 test score.
- The CV page and PDF no longer give phone numbers or a birth date, and the PDF button sits on the right of the name. Under Projects, harus-skills replaces cappuccino.
- Filenames carry the language: Chinese and Japanese posts end in `.zh.md` and `.ja.md`, English ones have no suffix, and the site no longer guesses it from the text. `make check` rejects a Chinese or Japanese post without its suffix.
- The home page's release card shows the post's description under its title.
- The Chinese and Japanese interface text reads as written in those languages rather than translated from English, starting with the home page headline. The About page keeps its wording.
- Post lists in a narrow column, such as the three on the home page, put the date and length under the title instead of beside it, so titles no longer break after every word or two.
- A listing is the same set in every language: the `/zh/` and `/ja/` index, tag, category, journal-archive, series and shelf pages list every published post. Each opens in the page's language when the post has that translation, and otherwise at its main page, with a language pill. A translated post keeps its number and its older and newer neighbours.
- The header is two lanes at every width above 52rem — brand and controls, then the nav — and three rows below it. The nav no longer wraps, so the header keeps one height in English, Chinese and Japanese instead of reflowing when the labels change width.
- `make dev` starts the dev server, the name the workstation KB and Apricot sites use; `make local` still works. CI runs `make check` instead of repeating its steps.
- Astro 7.4.12, Playwright 1.65.1, Mermaid 12.3.0 and the other dependencies moved to their latest releases, matching the other two sites.
- `/tech/series/` shows three shelves for the four remaining series, and an empty state ("No series
  right now.") if there is ever none. The smoke suite follows Effective C++ instead of a withdrawn
  series, and the copy-button check uses a post.

### Fixed

- Labels in Mermaid boxes that a post fills with its own pale color are readable in dark mode. They kept the page's near-white text.
- The Kafka architecture diagram's legend names Kafka's parts instead of Archify's default "User UI" and "Agent logic".
- Posts get the right language tag when they carry a lot of code. The guess counted code, tags and URLs as English words, so Chinese posts such as the runc and gRPC ones were marked English. It now reads prose only and weighs a Chinese character against a word by reading time. Two 2024 weekly reports state their language in `lang`.
- `/zh/` and `/ja/` no longer render a heading and a waveform with nothing under them. `/zh/tech/`, `/zh/journal/`, `/zh/life/`, `/zh/tags/` and `/zh/tech/series/` were empty shells, and the home page dropped its release card and section lists, because the locale pages filtered posts by the page's language while every post is written in one language at one URL.
- Tag, category, journal-archive and series-album pages build under `/zh/` and `/ja/` as well, so a locale index links to pages that exist instead of 404s.
- CI pins rumdl to 0.3.4 instead of the newest 0.3 release. A release under three days old
  (0.3.5, 2026-11-18) reformats list spacing and failed the gate on unchanged posts.
- `make help` suppresses filename prefixes when `e2e.mk` is included alongside `Makefile`.
- Series chapters take `tags`: shown on the chapter page, listed on `/tags/` and `/tags/<tag>/` next to posts (labeled Series), and indexed for search. Before, the series schema silently dropped them.
- The frontmatter check rejects series chapter keys the series schema would silently drop.

### Removed

- The **On repeat** playlist: `src/data/playlist.yaml`, its content collection, the `Playlist`
  component, and the section on `/currently` and the home page. Every track was dated 2 or 30
  September and nothing fed it since, and the Apple Music history it would have needed is a rolling
  `recent/played` window rather than a log, so it could only be kept true by hand. `/currently/#listen`
  is gone with it.
- The 18 series drafted by agents in November 2026 (116 chapters and their diagrams). They are
  withdrawn, a deliberate exception to "URLs of published pages never change": their
  `/tech/series/<name>/` and chapter URLs now return 404, with no redirects. The four series written
  in 2021 and 2022 (Effective C++, More Effective C++, Kubernetes Notes, How Networks Work) stay.

## 2026-11-04 — CV content refresh

### Changed

- The CV's two project sections (`agents`, `systems`) are one `projects` section in `cv.yaml`,
  `/cv/` and the PDF.

### Fixed

- `/cv/` skips the bullet list for a role that has none, instead of rendering an empty list.

## 2026-11-04 — Two-tier series architecture and album landing pages

### Added

- Dedicated album pages under `/tech/series/<album>/` (`src/pages/tech/series/[album]/index.astro`) featuring complete vinyl-sleeve tracklists, chapter descriptions, track durations, and bidirectional album pager navigation.
- Curated series descriptions in `src/lib/posts.ts` (`SERIES_DESCRIPTIONS`) and `albumHref` helper.

### Changed

- Replaced `/tech/series/` 25rem overflowing card layout with a clean catalog grid: each series card displays album metadata, description, opening 3-track preview, and a link into the dedicated album page.
- Upgraded chapter reader (`src/pages/tech/series/[album]/[chapter].astro`) back link to point directly to its parent series album page.
- Added E2E smoke tests in `e2e/smoke.spec.ts` verifying series catalog navigation and album tracklists.

## 2026-11-03 — 39 Music footer call response

### Changed

- The footer call and response now plays the authentic, uncut concert call section of "39みゅーじっく！" (mikitoP) in one continuous single-click sequence: `準備OK？` → `Yes!` launches the full master track section (`39みゅーじっく！` → `大サービス！ (Oh Yeah!)` → `大熱唱！ (Hey!)` → `未体験Night！ (Oh Yeah!)` → `準備OK？ (Yes!)` → `もう一度名前呼んで！ (初音ミク!)`).
- Penlights continuously sway to the 130 BPM rhythm throughout the entire section, synchronized with `timeupdate` cue transitions, and retract when the section completes.

### Removed

- Removed the footer `<PianoStrip />` keyboard, clearing space for future 3D Miku additions.

## 2026-11-03 — CI preparation and redundant work

### Changed

- CI cancels superseded PR runs while preserving every main push, and skips PRs changing only
  explicitly listed root documentation. Blog posts and diagrams retain the complete gate.
- CI installs only Bun and rumdl with mise's built-in cache and checks out only Archify's skill
  directory. Installation, formatting and validation have separate timing steps.
- Diagram rendering runs once during the site build instead of repeating in standalone verification
  and type sync. The build still renders and validates every diagram; dev-mode generation is retained.
- The combined gate validates content, builds once (including Astro's type generation), then runs
  TypeScript against those generated types instead of running a second content/type sync first.
- The 50-run baseline and measured follow-up are recorded in `CI_PERFORMANCE.md`.

## 2026-11-03 — CV page and PDF

### Added

- The CV lives in `src/data/cv.yaml`, the one source for both outputs: `/cv/` is a component page
  in the blog's style (roles as a tracklist that expands, an "Updated" date, a PDF download), and
  `assets/cv/cv.typ` renders the formal PDF with a "Last updated" footer; `make cv` writes
  `public/cv.pdf`. Typst is pinned in `mise.toml`.

### Removed

- `docs/cv.md` and the `PageDoc` component, replaced by `src/data/cv.yaml` and `src/pages/cv.astro`.

### Fixed

- The header navigation and the footer link to `/cv/` again; the entry was lost in the move from MkDocs.

## 2026-11-03 — Headless browser checks

### Added

- Headless-Chromium checks via the playwright-verify skill: `make e2e` runs the specs in `e2e/`
  (home smoke; mermaid diagrams render inside their figure and survive a theme redraw) against a
  dev server on loopback 4332. `make e2e-probe ROUTE=/path` screenshots one route.

## 2026-10-27 — Travel Atlas and trip routes

### Added

- Header navigation, footer links, and `/life/` chip entry pointing to `/travel/`.
- Travel Atlas at `/travel/`: an interactive catalog of journeys with responsive SVG route maps, metadata cards, and chronological stats.
- Trip detail view at `/travel/<slug>/`: equirectangular map projection, structured daily logs & reflections, interactive stops timeline, and narrative mementos with coordinate linking.
- GeoJSON content collection (`src/content.config.ts`) and validation gate (`scripts/travel.ts`) in `bun run verify` enforcing schema constraints, coordinate precision (≤4 decimals), and referential integrity (Decision D15).

## 2026-10-20 — Journal piano roll, Life shelves, and playable footer keys

### Added

- Journal piano roll (`PianoRoll.astro`) on `/journal/` and `/journal/archive/<year>/`: a 53-week
  CSS grid across `review`, `refresh` and `weekly` lanes with live note readout.
- Life shelves (`LifeShelves.astro`) on `/life/`: Live & Stage concert cards, a collapsible
  Magical Mirai theme anthology (2014–2026, from `src/data/magical-mirai.yaml`), a Bookshelf with
  jacket covers, and Essays.
- Web Audio synthesis on the footer `<PianoStrip />`: clicking or pressing Enter/Space on any key
  plays its pitch, and answering `準備OK？` plays the B-flat major arpeggio (`B♭3 · D4 · F4`).
- Hover and focus highlight on the post list; the newest release card's waveform pulses on hover.

### Changed

- Site config and math helper moved to TypeScript (`astro.config.ts`, `src/lib/math.ts`), with
  `bun run typecheck` gated in `bun run verify`.

## 2026-10-12 — Footer and Currently

### Changed

- The light-theme footer is a pale wash of the palette with a glow edge instead of a full glow fill,
  so the penlights stop vibrating against it. Snow, sakura and sunset are retuned to shared
  lightness per role (contrast checks now cover the footer and penlights).
- The penlights use the palette accent like the lit piano keys, and the chord presses B-flat, D, F
  in turn when you answer the call.
- Currently is refreshed: Genshin Impact, Wuthering Waves, Arknights: Endfield; LLM and agent
  practice; 亲密关系 and 薬屋の独り言 Season 2.
- Use is a compact section of Currently (one row per kind).

### Removed

- The Use tab and page in the header.

## 2026-10-11 — Diagrams and math

### Fixed

- Mermaid diagrams render again (18 diagrams in 6 posts), drawn in the browser with colors from the
  current palette and mode; the library loads only on pages that have a diagram.
- Math renders again (5 posts), typeset at build time with KaTeX; a paragraph holding one formula
  displays as a centered block, as on the MkDocs site.
- Prices in the k3s migration post are escaped (`\$`) so they no longer pair up as a formula.

### Added

- Back-to-top button (bottom right) once the header scrolls out of view; smooth in-page scrolling
  unless reduced motion is set.

### Changed

- About is a component page (`src/pages/about.astro`): a before/now role comparison, project
  cards, "Outside of code" with exact names from the journals, and the life-long rules as a
  full-width section.
- Agent files are harness-neutral: instructions in `AGENTS.md` (`CLAUDE.md` links to it) and
  skills in `.agents/skills/` (`.claude/skills` links to it).

## 2026-10-11 — Astro

The blog moves from MkDocs + Material to Astro, with the same posts at the same URLs.

### Added

- Astro site at the repo root; posts stay in `docs/`. Series chapters, journal year archives, tech
  category pages, About, CV and an RSS feed at `/rss.xml`.
- Pages: Home, Currently (Play, Practice, Listen, Read & watch, Build), Use, Series, and a
  "Track not found" 404.
- Miku design system: four palette tracks named after Mozart's K. 333 movements (header pill),
  keyboard footer with the B♭ chord lit, 準備OK？ penlight call, piano-key reading bar, track
  numbers and lengths, AI-generated Miku illustrations credited under the Piapro Character
  License, an ID favicon that follows the palette.
- Per-article `lang` (detected, overridable in frontmatter); interface in English.
- Gates in `make check`: palette contrast, frontmatter contract, build, URL parity with the old
  MkDocs site.

### Changed

- Covers move from `{ .post-cover }` lines into `cover` / `cover_alt` frontmatter.
- Categories and tags must be lowercase.
- Dead `cdn.azusachino.icu` images brought into `docs/assets` (EXIF/GPS stripped); old `.icu`
  text references moved to `azusachino.com`.

### Removed

- MkDocs, Material, the Python hooks and scripts, and Google Analytics.
- Pointers to the defunct `note.azusachino.icu` reading notes.
