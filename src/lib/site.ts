import { DEFAULT_LOCALE, localePath, ui, type Locale } from './i18n';

// Site-wide constants shared by the layout, header and feed.
export const SITE = {
  title: 'Idealistic Daydreamer',
  author: 'haru',
  url: 'https://azusachino.com',
  description: 'A palette gives you the capability; you are the source of possibility.',
};

// Main navigation, in display order.
export function getNav(locale: Locale = DEFAULT_LOCALE) {
  const copy = ui(locale);
  return [
    { label: copy.nav.home, href: localePath('/', locale) },
    { label: copy.nav.tech, href: localePath('/tech/', locale) },
    { label: copy.nav.series, href: localePath('/tech/series/', locale) },
    { label: copy.nav.journal, href: localePath('/journal/', locale) },
    { label: copy.nav.life, href: localePath('/life/', locale) },
    { label: copy.nav.travel, href: localePath('/travel/', locale) },
    { label: copy.nav.currently, href: localePath('/currently/', locale) },
    { label: copy.nav.about, href: localePath('/about/', locale) },
    { label: copy.nav.cv, href: localePath('/cv/', locale) },
  ];
}

export const NAV = getNav(DEFAULT_LOCALE);

// Palette "tracks": the same layout, repainted. Values live in global.css
// under [data-palette]; every one is contrast-checked in both modes.
// Named after the movements of Mozart's Piano Sonata No. 13 in B-flat
// major, K. 333, in playing order; the finale's cadenza is the fourth track.
export const PIECE = 'Mozart · K. 333';
export const PALETTES = [
  { id: 'teal', name: 'I. Allegro' },
  { id: 'snow', name: 'II. Andante cantabile' },
  { id: 'sakura', name: 'III. Allegretto grazioso' },
  { id: 'sunset', name: 'Cadenza' },
];
