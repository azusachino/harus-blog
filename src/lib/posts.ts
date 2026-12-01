import { getCollection, type CollectionEntry } from 'astro:content';
import { DEFAULT_LOCALE, localePath, normalizePostLang, ui, type Locale } from './i18n';

export type Section = 'tech' | 'journal' | 'life';
export const SECTIONS: Section[] = ['tech', 'journal', 'life'];
export type Post = CollectionEntry<Section>;
export type SeriesEntry = CollectionEntry<'series'>;

const LOCALE_SUFFIX = /\.(en|zh|ja)$/;

function isTranslationId(id: string): boolean {
  return LOCALE_SUFFIX.test(id);
}

export interface LocalizedPost {
  post: Post;
  primary: Post;
  isTranslated: boolean;
  originalLocale: Locale;
  availableLocales: Locale[];
}

export interface LocalizedChapter {
  chapter: SeriesEntry;
  primary: SeriesEntry;
  isTranslated: boolean;
  originalLocale: Locale;
  availableLocales: Locale[];
}

// Future-dated posts are drafts, as in the MkDocs build.
export async function publishedLocalized(section: Section, locale: Locale = DEFAULT_LOCALE): Promise<LocalizedPost[]> {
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
    const primary = group.find((p) => !isTranslationId(p.id)) ?? group[0];
    const variants = new Map<Locale, Post>();
    for (const p of group) {
      variants.set(normalizePostLang(postLang(p)), p);
    }
    const originalLocale = normalizePostLang(postLang(primary));
    const match = variants.get(locale);
    const post = match ?? primary;
    resolved.push({
      post,
      primary,
      isTranslated: Boolean(match) || originalLocale === locale,
      originalLocale,
      availableLocales: [...variants.keys()],
    });
  }

  return resolved.sort((a, b) => b.post.data.created.getTime() - a.post.data.created.getTime());
}

export async function published(section: Section, locale: Locale = DEFAULT_LOCALE): Promise<Post[]> {
  return (await publishedLocalized(section, locale)).map((item) => item.post);
}

export function href(section: Section, post: Post, locale: Locale = DEFAULT_LOCALE) {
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

// Article language for the `lang` attribute: frontmatter `lang` wins,
// otherwise guess from the body: more kana than Han -> ja (Chinese posts
// quoting Japanese lyrics stay zh-CN), mostly Han -> zh-CN.
export function postLang(post: Post) {
  return post.data.lang ?? textLang(post.body ?? '');
}

export function chapterLang(chapter: SeriesEntry) {
  return chapter.data.lang ?? textLang(chapter.body ?? '');
}

export function textLang(body: string) {
  const kana = (body.match(/[぀-ヿ]/g) ?? []).length;
  const han = (body.match(/[㐀-鿿]/g) ?? []).length;
  const words = (body.match(/[A-Za-z]+/g) ?? []).length;
  if (kana > 20 && kana > han) return 'ja';
  if (han > words) return 'zh-CN';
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
export async function seriesAlbums(locale: Locale = DEFAULT_LOCALE) {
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
        const primary = group.find((c) => !isTranslationId(c.id)) ?? group[0];
        const variants = new Map<Locale, SeriesEntry>();
        for (const c of group) {
          variants.set(normalizePostLang(chapterLang(c)), c);
        }
        const originalLocale = normalizePostLang(chapterLang(primary));
        const match = variants.get(locale);
        resolvedChapters.push({
          chapter: match ?? primary,
          primary,
          isTranslated: Boolean(match) || originalLocale === locale,
          originalLocale,
          availableLocales: [...variants.keys()],
        });
      }
      const list = resolvedChapters.map((r) => r.chapter);
      const totalSeconds = list.reduce((sum, c) => sum + trackSeconds(c.body), 0);
      return {
        dir,
        disc: idx + 1,
        // "K8S学习笔记 01 - 初见" -> "K8S学习笔记"
        name: list[0].data.title.replace(/\s*\d+\s*-.*$/, ''),
        description: copy.series.descriptions[dir] ?? list[0].data.description ?? '',
        totalLength: formatSeconds(totalSeconds),
        chapters: list,
        localizedChapters: resolvedChapters,
      };
    });
}

export async function seriesShelves(locale: Locale = DEFAULT_LOCALE) {
  const copy = ui(locale);
  const allAlbums = await seriesAlbums(locale);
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
      title: locale === 'zh' ? '更多专栏' : locale === 'ja' ? 'その他の連載' : 'More Series',
      subtitle: locale === 'zh' ? '其他教程专辑' : locale === 'ja' ? 'その他のチュートリアル' : 'Additional tutorial albums',
      dirs: unassigned.map((a) => a.dir),
      albums: unassigned,
    });
  }
  return shelves;
}

export function albumHref(dir: string, locale: Locale = DEFAULT_LOCALE) {
  return localePath(`/tech/series/${dir}/`, locale);
}

export function seriesHref(c: { id: string; data: { slug?: string } }, locale: Locale = DEFAULT_LOCALE) {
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
    for (const { post: p } of await publishedLocalized(section, locale)) {
      tracks.push({
        tags: p.data.tags ?? [],
        title: p.data.title,
        href: href(section, p, locale),
        label: names[section],
        created: p.data.created,
        description: p.data.description,
        body: p.body,
        lang: postLang(p),
      });
    }
  }
  for (const album of await seriesAlbums(locale)) {
    for (const c of album.chapters) {
      tracks.push({
        tags: c.data.tags ?? [],
        title: c.data.title,
        href: seriesHref(c, locale),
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
