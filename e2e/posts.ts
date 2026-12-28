// What docs/ says about its posts, so specs check the rules on whatever posts
// exist instead of naming some. A renamed or edited post must not fail a spec.
import { readdirSync, readFileSync } from 'node:fs';

export interface Translation {
  section: string;
  slug: string;
  locale: string;
  llm: boolean;
}

export const SECTIONS = ['tech', 'journal', 'life'];

// Sibling files (`<name>.zh.md`, `<name>.ja.md`) that sit beside an unsuffixed original.
export function translations(): Translation[] {
  return SECTIONS.flatMap((section) => {
    const dir = new URL(`../docs/${section}/posts/`, import.meta.url);
    const files = readdirSync(dir, { recursive: true, encoding: 'utf8' });
    return files.flatMap((file) => {
      const [, name, locale] = /^(.*)\.(zh|ja)\.md$/.exec(file) ?? [];
      if (!name || !files.includes(`${name}.md`)) return [];
      const frontmatter = readFileSync(new URL(file, dir), 'utf8').split('\n---')[0];
      const slug = /^slug:\s*["']?([^"'\s]+)/m.exec(frontmatter)![1];
      return [{ section, slug, locale, llm: /^llm:/m.test(frontmatter) }];
    });
  });
}
