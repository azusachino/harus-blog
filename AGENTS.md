# Project: Idealistic Daydreamer (blog)

Personal blog built with **Astro**, themed after Hatsune Miku. Posts are plain Markdown in `docs/`,
split into type-based sections — **no year-wise layout**. The site code is at the repo root
(`src/`, `scripts/`, `public/`). Served by Caddy on harus-k3s (`03-core/harus-blog`), built nightly.

## Stack & tooling

- `mise` pins bun and rumdl; **`make` is the task runner**; bun runs everything (no Python).
- `make dev` (dev server :4321; `make local` is the same target) · `make build` (`dist/`) · `make fmt` · `make check` (the gate) · `make e2e` (headless-Chromium checks: build + preview on :4332, specs in `e2e/`).
- `make check` = prettier + rumdl, then `bun run verify`: palette contrast (`scripts/contrast.ts`),
  frontmatter contract (`scripts/frontmatter.ts`), and `astro build`. CI and the cluster builder run the same.
- On this network installs need `BUN_CONFIG_REGISTRY=https://registry.npmmirror.com/`; strip mirror
  URLs from `bun.lock` afterwards. New packages wait 3 days (bun cooldown).
- The dev server runs as a background daemon: after changing `astro.config.ts`, a collection or a
  Markdown plugin, `bunx --bun astro dev stop`, delete `node_modules/.astro`, and start again —
  the content cache does not notice those changes.
- `CHANGELOG.md` records site changes (not posts): one dated entry per merged change.

## Content layout

- **Owner-only `docs/`** — Every Markdown file under `docs/` (tech posts, series chapters, journals,
  life essays) is written by the owner. Agents work on site code (`src/`, `scripts/`, `public/`),
  build/lint/frontmatter checks, and images/assets (LLM-assisted art, resizing, EXIF stripping), and
  never draft, rewrite, or polish prose under `docs/`. One exception: when the owner asks for it,
  agents translate a post into its sibling language files. Lines already in the target language stay
  as written, a translated quotation with a named author is marked as a translation, every file
  with translated text carries `llm: translated`, and the owner reads it before it is published.
- **Tech** — `docs/tech/posts/` + `docs/tech/series/<name>/NN.<title>.md` (ordered tutorials; the
  filename sets the order and, by default, the URL: `/tech/series/<name>/NN.<title>/`; an optional `slug` overrides the URL segment so a renumbered chapter keeps its published URL).
- **Journal** — `docs/journal/posts/<YYYY>/…`: weekly reports, monthly refreshes, yearly reviews.
- **Life** — `docs/life/posts/`: books, concerts, essays.
- **About** — `src/pages/about.astro`, a component page; its wordings are the owner's (ask before
  changing them). **CV** — `src/data/cv.yaml`, rendered by `src/pages/cv.astro` and by `assets/cv/cv.typ` (`make cv` → `public/cv.pdf`; commit the PDF with the YAML).
- **Data pages** — `src/data/*.yaml`: `currently.yaml` (Play/Practice/Read & watch) and `use.yaml`
  (Dev/Devices/Subscriptions). Lists are the owner's; ask before adding entries.
- Images: `docs/assets/images/<YYYY>/<MM>/…`, `docs/assets/book/`. Served at `/assets/…`.

## Conventions

- Frontmatter contract, enforced by the build: `title`, `created`, optional `modified`,
  `description`, `categories`, optional `tags`, `slug`, `comments: true`, optional `cover` + `cover_alt`
  — in that order. Series chapters need only `title` + `created` + `description` (optional `modified`, `tags`, `slug`, `cover` + `cover_alt`); any other key fails the check, since the series schema would drop it. Series tags are broad topics (`linux`, `java`, `kubernetes`, `concurrency`, `memory`, …), not product or library names that a broader tag already covers (`jvm`, `kafka`, `runc`); add a new tag only when it will cover at least two pages. A cover is the chapter's own image, never one borrowed from another post.
  Categories and tags are **lowercase** (`research`/`practice`, `weekly`/`refresh`/`review`, `life`). Optional `lang`
  (`en`/`zh-CN`/`ja`) corrects the language when the filename's is wrong. Optional `llm` (`translated`/`improved`), after `lang` and on
  posts only, says what an LLM did to the text and shows as a label beside the date.
- `created`/`slug` drive ordering and URLs (`/<section>/<slug>/`); future-dated posts are drafts.
- Posts stay plain CommonMark: no MDX, no attribute markers, no shortcodes. The cover lives in
  frontmatter; embeds get components, not syntax inside posts.
- Diagrams: ` ```mermaid ` fences, drawn in the browser by `src/components/Mermaid.astro` (loaded
  only on pages that have one, colored by the palette). Math: `$…$` inline, `$$…$$` or a paragraph
  holding one formula for display, rendered at build time by KaTeX (`src/lib/math.ts`). A literal
  dollar in a paragraph that has another one is written `\$` (prices), or the two pair up as math.
- Images live in `docs/assets`, never on an external host (a dead CDN cost ten images once). One exception, the owner's call: `MeteorShower` shows video thumbnails straight from YouTube, with a fallback when one fails. Before
  committing a photo, resize to ≤2000px and strip EXIF/GPS (phone photos carry home coordinates).
- Giscus comments map threads by page title (`<title> - Idealistic Daydreamer`): never change a
  published post's title or the title format.
- URLs of published pages never change.
- **Locales**: `en` is unprefixed, `/zh/` and `/ja/` are the other two. A locale is the site's
  *chrome* language. Every page except a post body exists in all three, and every listing (index,
  tag, category, archive, series, shelf) lists the same posts in every locale — each at that
  locale's translation when it has one, otherwise at the post's unprefixed URL, with a language
  pill when it is not in the page's language. The filename says the language: `<name>.zh.md`,
  `<name>.ja.md`, and no suffix for English; `make check` fails an unsuffixed file that reads as
  Chinese or Japanese. The first language a post has (English, Chinese, Japanese) gets the
  unprefixed URL, the others their locale's prefix, and no page is built for a locale that has no
  file. `publishedListing`, `seriesListing` and `taggedTracks` are the listing set; `publishedLocalized`, `seriesAlbums` and
  the `groupedListings` builders decide which pages exist.
- **Public content safety**: Never commit `file:///` scheme links or absolute local filesystem paths (`/home/`, `/Users/`) into blog posts or site documents. For repository and code references, always use canonical public GitHub URLs (`https://github.com/azusachino/<repo>/tree/main/...`) or relative site links. Audit authoring diffs with `git grep -E "(file:///|/home/|/Users/)" docs/`.

## Adding UI (pages, components, palettes)

- Pages in `src/pages/`, components in `src/components/`, shared logic in `src/lib/`. Reuse
  `Base` (layout), `Article` (post-like pages), `Waveform`, `PostList` before writing new ones.
- Colors come only from the tokens in `src/styles/global.css` (`--primary`, `--glow`, `--accent`, …),
  never hex in components. A new palette is a `[data-palette]` block plus an entry in
  `src/lib/site.ts`; `scripts/contrast.ts` must pass (text 4.5:1, lit keys 3:1).
- Every animation has a `prefers-reduced-motion` path that still makes sense without motion (the
  global rule shortens animations to 0.01ms, so timed effects need their own fallback).
- Keyboard focus stays visible on every background; new controls get accessible names.
- Decoration does one thing. The footer music player was cut for having too many controls.
- Miku: colors and motifs are free to use; illustrations follow the Piapro Character License
  (non-commercial, credited, not official-looking, no promotion). Never quote song lyrics.
- External data is fetched at build time only (GitHub is the only source); a new source needs the
  owner's decision. No third-party analytics.
