// The frontmatter contract (see ../AGENTS.md); it predates Astro (it was an
// MkDocs build hook). The content-collection schema checks types and
// lowercase categories/tags; this checks presence and key order.
// Usage: bun scripts/frontmatter.ts  (exits 1 and lists every problem)
import { readFileSync } from 'node:fs';
import { Glob } from 'bun';
import { textLang } from '../src/lib/text-lang';

const DOCS = new URL('../docs/', import.meta.url).pathname;
const CONTENT_DIRS = ['tech/posts', 'tech/series', 'journal', 'life'];
const REQUIRED = ['title', 'created', 'description', 'categories', 'slug', 'comments'];
// Optional keys still have a fixed place in canonical sequence.
const ORDER = ['title', 'created', 'modified', 'description', 'categories', 'tags', 'slug', 'lang', 'llm', 'comments', 'cover', 'cover_alt'];
const SERIES_REQUIRED = ['title', 'created', 'description'];
// The series schema (src/content.config.ts) silently drops any other key.
const SERIES_ALLOWED = ['title', 'created', 'modified', 'description', 'tags', 'slug', 'lang', 'cover', 'cover_alt'];
const EXEMPT = new Set(['index.md', 'about.md']);

function check(rel: string): string[] {
  const text = readFileSync(DOCS + rel, 'utf8');
  const match = /^---\n([\s\S]*?)\n---/.exec(text);
  if (!match) return ['missing frontmatter'];
  // Top-level keys only: unindented `key:` lines.
  const keys = [...match[1].matchAll(/^([A-Za-z_][\w-]*):/gm)].map((m) => m[1]);
  const required = rel.startsWith('tech/series/') ? SERIES_REQUIRED : REQUIRED;
  const problems = required.filter((k) => !keys.includes(k)).map((k) => `missing key '${k}'`);
  if (required === SERIES_REQUIRED)
    for (const k of keys.filter((k) => !SERIES_ALLOWED.includes(k))) problems.push(`series chapters do not use '${k}'`);
  const present = keys.filter((k) => ORDER.includes(k));
  const expected = ORDER.filter((k) => keys.includes(k));
  if (present.join() !== expected.join()) problems.push(`key order [${present}] should be [${expected}]`);
  if (required.includes('comments') && !/^comments:\s*true\s*$/m.test(match[1])) problems.push("'comments' must be true");

  // The filename carries the language; without a suffix the site says English.
  if (!/\.(en|zh|ja)\.md$/.test(rel) && !keys.includes('lang')) {
    const lang = textLang(text.slice(match[0].length));
    if (lang !== 'en') problems.push(`reads as ${lang}: name it .${lang.slice(0, 2)}.md, or set 'lang: en' if it is English`);
  }

  // Prevent local machine path and file URI leaks in public markdown
  if (/file:\/\/\//.test(text)) problems.push("forbidden 'file:///' scheme URL found");
  if (/\/home\/[a-zA-Z0-9_-]+/.test(text)) problems.push("forbidden local '/home/<user>' filesystem path found");
  if (/\/Users\/[a-zA-Z0-9_-]+/.test(text)) problems.push("forbidden local '/Users/<user>' filesystem path found");

  return problems;
}

const failures: string[] = [];
let checked = 0;
for (const dir of CONTENT_DIRS) {
  for (const rel of new Glob(`${dir}/**/*.md`).scanSync(DOCS)) {
    if (EXEMPT.has(rel.split('/').pop()!)) continue;
    checked++;
    for (const p of check(rel)) failures.push(`${rel}: ${p}`);
  }
}
for (const f of failures.sort()) console.error(`FAIL ${f}`);
console.log(`${checked} content files: ${failures.length ? `${failures.length} problems` : 'frontmatter contract holds'}`);
process.exit(failures.length ? 1 : 0);
