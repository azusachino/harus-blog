// Public surface of the i18n layer. Code lives in the sibling modules:
// locales (the supported set), paths (URL shape), ui (copy catalogs).
export {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_META,
  NON_DEFAULT_LOCALES,
  isLocale,
  normalizePostLang,
  toLocale,
  type Locale,
} from './locales';
export { localeFromPathname, localePath, localePaths, stripLocalePrefix, switchLocalePath } from './paths';
export { ui, type UiCopy } from './ui';
