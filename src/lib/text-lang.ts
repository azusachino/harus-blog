// The language a text is written in, guessed from its prose. Free of Astro
// imports so a spec can call it directly.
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
