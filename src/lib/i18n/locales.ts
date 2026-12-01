// The supported locale set and what each one needs outside its own copy.
// Everything here is data about a language, never a sentence a reader sees;
// sentences live in ui/<locale>.ts.
export type Locale = 'en' | 'zh' | 'ja';

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALES: readonly Locale[] = ['en', 'zh', 'ja'] as const;
export const NON_DEFAULT_LOCALES: readonly Exclude<Locale, 'en'>[] = ['zh', 'ja'] as const;

export const LOCALE_META: Record<
  Locale,
  {
    label: string;
    shortLabel: string;
    htmlLang: string;
    giscusLang: string;
    ogLocale: string;
  }
> = {
  en: {
    label: 'English',
    shortLabel: 'EN',
    htmlLang: 'en',
    giscusLang: 'en',
    ogLocale: 'en_US',
  },
  zh: {
    label: '中文',
    shortLabel: '中文',
    htmlLang: 'zh-CN',
    giscusLang: 'zh-CN',
    ogLocale: 'zh_CN',
  },
  ja: {
    label: '日本語',
    shortLabel: '日本語',
    htmlLang: 'ja',
    giscusLang: 'ja',
    ogLocale: 'ja_JP',
  },
};

export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.includes(value as Locale);
}

// Route params and frontmatter arrive as loose strings; narrow them once here
// instead of casting at each call site.
export function toLocale(value: string | undefined): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

// `lang` frontmatter and sibling filenames carry BCP 47-ish tags ('zh-CN',
// 'ja', 'en'); the site only distinguishes the three catalogs.
export function normalizePostLang(lang: string | undefined): Locale {
  if (!lang) return 'en';
  const lower = lang.toLowerCase();
  if (lower.startsWith('zh')) return 'zh';
  if (lower.startsWith('ja') || lower.startsWith('jp')) return 'ja';
  return 'en';
}
