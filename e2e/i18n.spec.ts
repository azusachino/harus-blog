import { expect, test } from '@playwright/test';
import { textLang } from '../src/lib/text-lang';
import { SECTIONS, translations } from './posts';

test('home renders en by default with hreflang alternates and switches to zh and ja', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveCount(1);
  await expect(page.locator('link[rel="alternate"][hreflang="ja"]')).toHaveCount(1);
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveCount(1);

  await page.locator('[data-lang-switch="zh"]').click();
  await expect(page).toHaveURL(/\/zh\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('header nav a[href="/zh/tech/"]')).toHaveText('技术');

  await page.locator('[data-lang-switch="ja"]').click();
  await expect(page).toHaveURL(/\/ja\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(page.locator('header nav a[href="/ja/tech/"]')).toHaveText('技術');

  await page.locator('[data-lang-switch="en"]').click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('a post with no translation offers only its own language and has no prefixed page', async ({ page }) => {
  await page.goto('/tech/understanding-aeron/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://azusachino.com/tech/understanding-aeron/');
  await expect(page.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveCount(0);
  await expect(page.locator('link[rel="alternate"][hreflang="ja"]')).toHaveCount(0);
  await expect(page.locator('.lang-switch a')).toHaveCount(1);
  await expect(page.locator('.lang-switch a')).toHaveText('EN');
  await expect(page.locator('.lang-switch a')).toHaveAttribute('aria-current', 'true');

  for (const path of ['/zh/tech/understanding-aeron/', '/ja/tech/understanding-aeron/']) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
});

test('a Chinese original owns the unprefixed URL, keeps its lang, and has no duplicate under /zh/', async ({ page }) => {
  await page.goto('/tech/blog-setup/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('article.post')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('.lang-fallback')).toHaveCount(0);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://azusachino.com/tech/blog-setup/');
  await expect(page.locator('.lang-switch a')).toHaveCount(1);
  await expect(page.locator('.lang-switch a')).toHaveText('中文');
  await expect(page.locator('.lang-switch a')).toHaveAttribute('aria-current', 'true');

  const duplicate = await page.goto('/zh/tech/blog-setup/');
  expect(duplicate?.status()).toBe(404);
});

test('the language guess reads prose, not code, tags or addresses', () => {
  const code = '\n```go\n' + 'func main() { fmt.Println(err) }\n'.repeat(40) + '```\n';
  const chinese = '这一段是中文正文, 用来说明程序的行为. '.repeat(5);
  const english = 'This paragraph is plain English prose about a program. '.repeat(5);
  expect(textLang(chinese + code + 'https://example.com/a/long/path '.repeat(20))).toBe('zh-CN');
  expect(textLang(english + code)).toBe('en');
  expect(textLang(english + '一个中文词')).toBe('en');
  expect(textLang('この段落は日本語の文章で、プログラムの動きを説明しています。'.repeat(3))).toBe('ja');
});

test('a translated post switches between its languages and keeps its title and place', async ({ page }) => {
  const posts = translations();
  test.skip(posts.length === 0, 'no post has a translation');
  const neighbours = () => page.locator('nav.prevnext a').evaluateAll((links) => links.map((a) => a.getAttribute('href')!.replace(/^\/(zh|ja)\//, '/')));
  for (const { section, slug, locale, llm } of posts) {
    const path = `/${section}/${slug}/`;
    await page.goto(path);
    const title = await page.title();
    const place = await neighbours();
    await page.locator(`.lang-switch [data-lang-switch="${locale}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}${path}$`));
    await expect(page.locator('html'), path).toHaveAttribute('lang', locale === 'zh' ? 'zh-CN' : locale);
    // Comments are matched by title, so every language must share it.
    expect(await page.title(), path).toBe(title);
    expect(await neighbours(), path).toEqual(place);
    await expect(page.locator('.meta .llm'), path).toHaveCount(llm ? 1 : 0);
  }
});

test('tag and category pages exist in every locale and list the same tracks', async ({ page }) => {
  for (const path of [
    '/tags/kubernetes/',
    '/zh/tags/kubernetes/',
    '/ja/tags/kubernetes/',
    '/tech/category/practice/',
    '/zh/tech/category/practice/',
    '/ja/tech/category/practice/',
  ]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('.lang-switch a'), path).toHaveCount(3);
    await expect(page.locator('main .tracks > li').first(), path).toBeVisible();
  }
});

test('a locale list opens a translation when there is one, and the main page when there is none', async ({ page, request }) => {
  const hrefs = async (path: string) => {
    await page.goto(path);
    return page.locator('main .tracks > li > a').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  };
  const translated = new Set(translations().map((t) => `/${t.locale}/${t.section}/${t.slug}/`));
  for (const section of SECTIONS) {
    const main = await hrefs(`/${section}/`);
    expect(main.length, section).toBeGreaterThan(0);
    for (const locale of ['zh', 'ja']) {
      const expected = main.map((href) => (translated.has(`/${locale}${href}`) ? `/${locale}${href}` : href));
      expect(await hrefs(`/${locale}/${section}/`), `${locale} ${section}`).toEqual(expected);
      for (const href of expected.filter((h) => translated.has(h))) expect((await request.get(href)).status(), href).toBe(200);
    }
  }
});

test('every link in the search index and the feed opens a page', async ({ request }) => {
  const index: { url: string }[] = await (await request.get('/search-index.json')).json();
  const feed = await (await request.get('/rss.xml')).text();
  const paths = [...index.map((i) => i.url), ...[...feed.matchAll(/<guid[^>]*>([^<]+)</g)].map((m) => new URL(m[1]).pathname)];
  expect(paths.length).toBeGreaterThan(index.length);
  const dead = (await Promise.all(paths.map(async (p) => ((await request.get(p)).ok() ? [] : [p])))).flat();
  expect(dead).toEqual([]);
});

test('the header keeps one shape in every language', async ({ page }) => {
  const heights: number[] = [];
  for (const path of ['/', '/zh/', '/ja/', '/tech/', '/zh/tech/', '/ja/tech/']) {
    await page.goto(path);
    heights.push(await page.locator('.site-header').evaluate((el) => Math.round(el.getBoundingClientRect().height)));
  }
  // A wrapping nav used to move the header between languages at the same width.
  expect(new Set(heights).size, `header heights: ${heights.join(', ')}`).toBe(1);

  // Two lanes: the nav sits under the brand and controls, never beside them.
  await page.goto('/ja/');
  const brand = await page.locator('.site-header .brand').boundingBox();
  const nav = await page.locator('.site-header nav').boundingBox();
  expect(nav!.y).toBeGreaterThan(brand!.y + brand!.height - 1);
});
