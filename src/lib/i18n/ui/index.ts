import { DEFAULT_LOCALE, type Locale } from '../locales';
import { en } from './en';
import { ja } from './ja';
import { zh } from './zh';
import type { UiCopy } from './types';

export type { UiCopy };

// One catalog per locale, resolved at build time; there is no runtime lookup to
// fall back from, since every page is rendered for a known locale.
const DICT: Record<Locale, UiCopy> = { en, zh, ja };

export function ui(locale: Locale = DEFAULT_LOCALE): UiCopy {
  return DICT[locale];
}
