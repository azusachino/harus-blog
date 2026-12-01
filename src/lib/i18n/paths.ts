// URL shape for the three locales: the default locale is unprefixed so every
// published URL keeps working; zh and ja live under /zh/ and /ja/.
import { DEFAULT_LOCALE, NON_DEFAULT_LOCALES, type Locale } from './locales';

export function stripLocalePrefix(pathname: string): { locale: Locale; path: string } {
  const normalized = pathname.startsWith('/') ? pathname : `/${pathname}`;
  for (const loc of NON_DEFAULT_LOCALES) {
    const prefix = `/${loc}`;
    if (normalized === prefix || normalized === `${prefix}/`) {
      return { locale: loc, path: '/' };
    }
    if (normalized.startsWith(`${prefix}/`)) {
      return { locale: loc, path: normalized.slice(prefix.length) };
    }
  }
  return { locale: DEFAULT_LOCALE, path: normalized };
}

export function localeFromPathname(pathname: string): Locale {
  return stripLocalePrefix(pathname).locale;
}

// Prefix an internal path for one locale. External URLs, mail links and in-page
// anchors are returned untouched, so components can pass any href through.
export function localePath(path: string, locale: Locale): string {
  if (!path || path.startsWith('http://') || path.startsWith('https://') || path.startsWith('mailto:') || path.startsWith('#')) {
    return path;
  }
  const { path: clean } = stripLocalePrefix(path);
  if (locale === DEFAULT_LOCALE) return clean;
  return clean === '/' ? `/${locale}/` : `/${locale}${clean}`;
}

export function switchLocalePath(pathname: string, targetLocale: Locale, rootLocale: Locale = DEFAULT_LOCALE): string {
  const { path } = stripLocalePrefix(pathname);
  return localePath(path, targetLocale === rootLocale ? DEFAULT_LOCALE : targetLocale);
}

// Pages that exist once per non-default locale (home, about, cv, ...) build one
// path per locale from this, instead of repeating the same getStaticPaths body.
export function localePaths() {
  return NON_DEFAULT_LOCALES.map((locale) => ({ params: { locale } }));
}
