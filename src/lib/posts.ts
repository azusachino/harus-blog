import { getCollection, type CollectionEntry } from 'astro:content';
import { DEFAULT_LOCALE, LOCALES, LOCALE_META, localePath, normalizePostLang, ui, type Locale } from './i18n';

export type Section = 'tech' | 'journal' | 'life';
export const SECTIONS: Section[] = ['tech', 'journal', 'life'];
export type Post = CollectionEntry<Section>;
export type SeriesEntry = CollectionEntry<'series'>;

// What a page is for: `own` builds pages only where this locale has a file, and
// `all` lists every item once at the URL it owns, which is what an index shows.
type ListingScope = 'own' | 'all';

const LOCALE_SUFFIX = /\.(en|zh|ja)$/;

function fileLocale(id: string): Locale | undefined {
  const match = LOCALE_SUFFIX.exec(id);
  return match ? (match[1] as Locale) : undefined;
}

type LangEntry = { id: string; body?: string; data: { lang?: string } };

// Strongest evidence first: filename suffix (.en/.zh/.ja), then frontmatter `lang`,
// then a body-text guess. A `.ja.md` dense in Han characters must never become zh-CN.
function entryLocale(entry: LangEntry): Locale {
  return fileLocale(entry.id) ?? normalizePostLang(entry.data.lang ?? textLang(entry.body ?? ''));
}

function entryLang(entry: LangEntry): string {
  const fromFile = fileLocale(entry.id);
  if (fromFile) {
    if (entry.data.lang && normalizePostLang(entry.data.lang) === fromFile) return entry.data.lang;
    return LOCALE_META[fromFile].htmlLang;
  }
  return entry.data.lang ?? textLang(entry.body ?? '');
}

export function postLocale(post: Post): Locale {
  return entryLocale(post);
}

export function chapterLocale(chapter: SeriesEntry): Locale {
  return entryLocale(chapter);
}

export interface ResolvedVariant<T> {
  item: T;
  primary: T;
  bodyLocale: Locale;
  // Locale that owns the unprefixed URL: English when a translation exists,
  // otherwise the language of the original file.
  rootLocale: Locale;
  // Prefix for this variant's URL; the root variant builds to the unprefixed path.
  urlLocale: Locale;
  // False when this locale has no file of its own, so no page is built for it.
  hasOwnUrl: boolean;
  originalLocale: Locale;
  availableLocales: Locale[];
}

// Group an entry with its translations. The unsuffixed file is the original and
// owns the unprefixed URL unless an English translation takes that slot.
export function resolveVariants<T extends { id: string }>(
  group: T[],
  locale: Locale,
  localeOf: (entry: T) => Locale,
): ResolvedVariant<T> {
  const primary = group.find((entry) => !fileLocale(entry.id)) ?? group[0];
  const variants = new Map<Locale, T>();
  for (const entry of [primary, ...group.filter((e) => e !== primary)]) {
    const key = localeOf(entry);
    if (!variants.has(key)) variants.set(key, entry);
  }
  const originalLocale = localeOf(primary);
  const rootLocale = variants.has(DEFAULT_LOCALE) ? DEFAULT_LOCALE : originalLocale;
  const match = variants.get(locale);
  const item = match ?? primary;
  return {
    item,
    primary,
    bodyLocale: localeOf(item),
    rootLocale,
    urlLocale: locale === rootLocale ? DEFAULT_LOCALE : locale,
    hasOwnUrl: locale !== rootLocale && Boolean(match),
    originalLocale,
    availableLocales: [rootLocale, ...[...variants.keys()].filter((l) => l !== rootLocale)],
  };
}

// The variant a listing links to: this locale's own page when it has one,
// otherwise the root variant at the unprefixed URL.
function listedVariant<T extends { id: string }>(group: T[], locale: Locale, localeOf: (entry: T) => Locale) {
  const variant = resolveVariants(group, locale, localeOf);
  return variant.hasOwnUrl ? variant : resolveVariants(group, DEFAULT_LOCALE, localeOf);
}

export interface LocalizedPost extends ResolvedVariant<Post> {
  post: Post;
  href: string;
}

export interface LocalizedChapter extends ResolvedVariant<SeriesEntry> {
  chapter: SeriesEntry;
  href: string;
}

// Future-dated posts are drafts, as in the MkDocs build.
async function collectPosts(section: Section, locale: Locale, scope: ListingScope): Promise<LocalizedPost[]> {
  const now = Date.now();
  const all = await getCollection(section);
  const nonDrafts = all.filter((p: Post) => p.data.created.getTime() <= now);

  const groups = new Map<string, Post[]>();
  for (const p of nonDrafts) {
    const list = groups.get(p.data.slug) ?? [];
    list.push(p);
    groups.set(p.data.slug, list);
  }

  const resolved: LocalizedPost[] = [];
  for (const group of groups.values()) {
    const variant = (scope === 'all' ? listedVariant : resolveVariants)(group, locale, postLocale);
    // A non-default locale builds pages only for translations it actually has;
    // the default (unprefixed) route always renders every post's root variant.
    if (scope === 'own' && locale !== DEFAULT_LOCALE && !variant.hasOwnUrl) continue;
    resolved.push({ ...variant, post: variant.item, href: href(section, variant.item, variant.urlLocale) });
  }

  return resolved.sort((a, b) => b.post.data.created.getTime() - a.post.data.created.getTime());
}

export async function publishedLocalized(section: Section, locale: Locale = DEFAULT_LOCALE) {
  return collectPosts(section, locale, 'own');
}

export async function published(section: Section, locale: Locale = DEFAULT_LOCALE): Promise<Post[]> {
  return (await publishedLocalized(section, locale)).map((item) => item.post);
}

// A listing lists every published post once, whatever language it is in: the
// page locale's translation when there is one, otherwise the post's main page.
export async function publishedListing(section: Section, locale: Locale = DEFAULT_LOCALE) {
  return collectPosts(section, locale, 'all');
}

export function href(section: Section, post: Post, locale: Locale = fileLocale(post.id) ?? DEFAULT_LOCALE) {
  return localePath(`/${section}/${post.data.slug}/`, locale);
}

// Reading time as a track length: CJK characters at ~400/min, Latin words at ~220/min.
export function trackSeconds(body = '') {
  const cjk = (body.match(/[぀-ヿ㐀-鿿]/g) ?? []).length;
  const words = (body.replace(/[぀-ヿ㐀-鿿]/g, ' ').match(/[A-Za-z0-9]+/g) ?? []).length;
  return Math.max(60, Math.round((cjk / 400 + words / 220) * 60));
}

export function formatSeconds(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function trackLength(body = '') {
  return formatSeconds(trackSeconds(body));
}

export function day(date: Date) {
  return date.toISOString().slice(0, 10);
}

// Article language for the `lang` attribute: filename suffix wins, then
// frontmatter `lang`, otherwise guess from the body: more kana than Han -> ja
// (Chinese posts quoting Japanese lyrics stay zh-CN), mostly Han -> zh-CN.
export function postLang(post: Post) {
  return entryLang(post);
}

export function chapterLang(chapter: SeriesEntry) {
  return entryLang(chapter);
}

export function textLang(body: string) {
  // Only prose counts: code, tags and URLs are Latin in every language.
  const prose = body
    .replace(/^( *)(```|~~~)[\s\S]*?^\1?\2.*$/gm, '')
    .replace(/<!--[\s\S]*?-->|<[^>]+>|`[^`\n]*`|https?:\S+/g, '')
    .replace(/\]\([^)]*\)/g, ']');
  const kana = (prose.match(/[぀-ヿ]/g) ?? []).length;
  const han = (prose.match(/[㐀-鿿]/g) ?? []).length;
  const words = (prose.match(/[A-Za-z]+/g) ?? []).length;
  if (kana > 20 && kana > han) return 'ja';
  // Weighed by reading time, as in trackSeconds: a character is less than a word.
  if (han / 400 > words / 220) return 'zh-CN';
  return 'en';
}

export const SERIES_DESCRIPTIONS: Record<string, string> = ui(DEFAULT_LOCALE).series.descriptions;

export interface SeriesShelfDef {
  id: string;
  title: string;
  subtitle: string;
  dirs: string[];
}

export const SERIES_SHELVES: SeriesShelfDef[] = [
  {
    id: 'systems',
    title: ui(DEFAULT_LOCALE).series.shelves.systems.title,
    subtitle: ui(DEFAULT_LOCALE).series.shelves.systems.subtitle,
    dirs: ['network'],
  },
  {
    id: 'languages',
    title: ui(DEFAULT_LOCALE).series.shelves.languages.title,
    subtitle: ui(DEFAULT_LOCALE).series.shelves.languages.subtitle,
    dirs: ['more-effective-cpp', 'effective-cpp'],
  },
  {
    id: 'data-cloud',
    title: ui(DEFAULT_LOCALE).series.shelves['data-cloud'].title,
    subtitle: ui(DEFAULT_LOCALE).series.shelves['data-cloud'].subtitle,
    dirs: ['k8s'],
  },
];

// Canonical album sequence derived from shelf order so DISC numbers run 01..N across shelves.
export const PINNED_SERIES: string[] = SERIES_SHELVES.flatMap((shelf) => shelf.dirs);

// URL segment of a chapter: frontmatter `slug` when set, else the filename (without locale suffix).
// The filename (NN.name) still sets the order, so a chapter can move without its URL changing.
export function chapterSlug(c: { id: string; data: { slug?: string } }) {
  return c.data.slug ?? c.id.split('/')[1].replace(LOCALE_SUFFIX, '');
}

// Series ("albums"): chapters grouped by directory, in filename order.
// `own` keeps the chapters this locale has a file for, which is what decides
// whether an album page is built; `all` lists every chapter, translated or not.
async function collectAlbums(locale: Locale, scope: ListingScope) {
  const copy = ui(locale);
  const allChapters = (await getCollection('series')).sort((a: SeriesEntry, b: SeriesEntry) => a.id.localeCompare(b.id));
  const albums = new Map<string, Map<string, SeriesEntry[]>>();

  for (const c of allChapters) {
    const dir = c.id.split('/')[0];
    const slug = chapterSlug(c);
    const bySlug = albums.get(dir) ?? new Map<string, SeriesEntry[]>();
    const list = bySlug.get(slug) ?? [];
    list.push(c);
    bySlug.set(slug, list);
    albums.set(dir, bySlug);
  }

  const order = (dir: string) => {
    const idx = PINNED_SERIES.indexOf(dir);
    return idx === -1 ? 999 : idx;
  };

  return [...albums]
    .sort(([a], [b]) => order(a) - order(b))
    .map(([dir, bySlug], idx) => {
      const resolvedChapters: LocalizedChapter[] = [];
      for (const group of bySlug.values()) {
        const variant = (scope === 'all' ? listedVariant : resolveVariants)(group, locale, chapterLocale);
        if (scope === 'own' && locale !== DEFAULT_LOCALE && !variant.hasOwnUrl) continue;
        resolvedChapters.push({ ...variant, chapter: variant.item, href: seriesHref(variant.item, variant.urlLocale) });
      }
      const list = resolvedChapters.map((r) => r.chapter);
      const totalSeconds = list.reduce((sum, c) => sum + trackSeconds(c.body), 0);
      const first = list[0];
      return {
        dir,
        disc: idx + 1,
        // "K8S学习笔记 01 - 初见" -> "K8S学习笔记"
        name: first?.data.title.replace(/\s*\d+\s*-.*$/, '') ?? dir,
        description: copy.series.descriptions[dir] ?? first?.data.description ?? '',
        totalLength: formatSeconds(totalSeconds),
        chapters: list,
        localizedChapters: resolvedChapters,
      };
    })
    .filter((album) => album.chapters.length > 0);
}

export async function seriesAlbums(locale: Locale = DEFAULT_LOCALE) {
  return collectAlbums(locale, 'own');
}

// Every album and chapter; `locale` picks the copy and any translation it has.
export async function seriesListing(locale: Locale = DEFAULT_LOCALE) {
  return collectAlbums(locale, 'all');
}

export async function seriesShelves(locale: Locale = DEFAULT_LOCALE) {
  const copy = ui(locale);
  const allAlbums = await seriesListing(locale);
  const byDir = new Map(allAlbums.map((a) => [a.dir, a]));
  const assigned = new Set<string>();

  const shelves = SERIES_SHELVES.map((shelf) => {
    const localized = copy.series.shelves[shelf.id];
    const albums = shelf.dirs
      .map((d) => {
        assigned.add(d);
        return byDir.get(d);
      })
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
    return {
      ...shelf,
      title: localized?.title ?? shelf.title,
      subtitle: localized?.subtitle ?? shelf.subtitle,
      albums,
    };
  }).filter((s) => s.albums.length > 0);

  const unassigned = allAlbums.filter((a) => !assigned.has(a.dir));
  if (unassigned.length > 0) {
    shelves.push({
      id: 'more',
      title: copy.series.more.title,
      subtitle: copy.series.more.subtitle,
      dirs: unassigned.map((a) => a.dir),
      albums: unassigned,
    });
  }
  return shelves;
}

export function albumHref(dir: string, locale: Locale = DEFAULT_LOCALE) {
  return localePath(`/tech/series/${dir}/`, locale);
}

export function seriesHref(c: { id: string; data: { slug?: string } }, locale: Locale = fileLocale(c.id) ?? DEFAULT_LOCALE) {
  return localePath(`/tech/series/${c.id.split('/')[0]}/${chapterSlug(c)}/`, locale);
}

// Everything the /tags/ pages list: published posts in every section, plus series chapters.
export interface TaggedTrack {
  tags: string[];
  title: string;
  href: string;
  label: string;
  created: Date;
  description?: string;
  body?: string;
  lang: string;
}

export async function taggedTracks(locale: Locale = DEFAULT_LOCALE): Promise<TaggedTrack[]> {
  const copy = ui(locale);
  const names: Record<Section, string> = {
    tech: copy.sections.tech.name,
    journal: copy.sections.journal.name,
    life: copy.sections.life.name,
  };
  const tracks: TaggedTrack[] = [];
  for (const section of SECTIONS) {
    for (const { post: p, href: postHref } of await publishedListing(section, locale)) {
      tracks.push({
        tags: p.data.tags ?? [],
        title: p.data.title,
        href: postHref,
        label: names[section],
        created: p.data.created,
        description: p.data.description,
        body: p.body,
        lang: postLang(p),
      });
    }
  }
  for (const album of await seriesListing(locale)) {
    for (const { chapter: c, href: chapterHref } of album.localizedChapters) {
      tracks.push({
        tags: c.data.tags ?? [],
        title: c.data.title,
        href: chapterHref,
        label: copy.series.chapterLabel,
        created: c.data.created,
        description: c.data.description,
        body: c.body,
        lang: chapterLang(c),
      });
    }
  }
  return tracks;
}

// Group listing entries per key across all locales so archive/category/tag/album
// pages only advertise language switches and hreflang alternates that actually build.
async function groupedListings<K, V>(
  forLocale: (locale: Locale) => Promise<Map<K, V>>,
): Promise<Array<{ locale: Locale; key: K; value: V; availableLocales: Locale[] }>> {
  const perLocale = await Promise.all(LOCALES.map(async (locale) => ({ locale, map: await forLocale(locale) })));
  const localesByKey = new Map<K, Locale[]>();
  for (const { locale, map } of perLocale) {
    for (const key of map.keys()) {
      const list = localesByKey.get(key) ?? [];
      list.push(locale);
      localesByKey.set(key, list);
    }
  }
  return perLocale.flatMap(({ locale, map }) =>
    [...map.entries()].map(([key, value]) => ({
      locale,
      key,
      value,
      availableLocales: localesByKey.get(key)!,
    })),
  );
}

export async function tagListings() {
  return groupedListings<string, TaggedTrack[]>(async (locale) => {
    const byTag = new Map<string, TaggedTrack[]>();
    for (const track of await taggedTracks(locale)) {
      for (const tag of track.tags) {
        byTag.set(tag, [...(byTag.get(tag) ?? []), track]);
      }
    }
    for (const items of byTag.values()) {
      items.sort((a, b) => b.created.getTime() - a.created.getTime() || a.href.localeCompare(b.href));
    }
    return byTag;
  });
}

export async function categoryListings() {
  return groupedListings<string, LocalizedPost[]>(async (locale) => {
    const byCategory = new Map<string, LocalizedPost[]>();
    for (const item of await publishedListing('tech', locale)) {
      for (const category of item.post.data.categories) {
        byCategory.set(category, [...(byCategory.get(category) ?? []), item]);
      }
    }
    return byCategory;
  });
}

export async function journalArchiveListings() {
  return groupedListings<string, LocalizedPost[]>(async (locale) => {
    const byYear = new Map<string, LocalizedPost[]>();
    for (const item of await publishedListing('journal', locale)) {
      const year = String(item.post.data.created.getUTCFullYear());
      byYear.set(year, [...(byYear.get(year) ?? []), item]);
    }
    return byYear;
  });
}

export type SeriesAlbum = Awaited<ReturnType<typeof seriesAlbums>>[number];

export async function seriesAlbumListings() {
  return groupedListings<string, { album: SeriesAlbum; disc: number; prevAlbum?: SeriesAlbum; nextAlbum?: SeriesAlbum }>(
    async (locale) => {
      const albums = await seriesListing(locale);
      return new Map(
        albums.map((album, idx) => [
          album.dir,
          { album, disc: idx + 1, prevAlbum: albums[idx - 1], nextAlbum: albums[idx + 1] },
        ]),
      );
    },
  );
}
