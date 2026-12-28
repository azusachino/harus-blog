import { expect, test } from '@playwright/test';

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

test('a Chinese post heavy in code is tagged Chinese, and an English one is not', async ({ page }) => {
  await page.goto('/tech/');
  for (const slug of ['runc-intro', 'practice-grpc-protobuf', 'compare-go-and-node', 'java-file-reading'])
    await expect(page.locator(`.tracks a[href="/tech/${slug}/"] .lang-pill`), slug).toHaveText('中文');
  await expect(page.locator('.tracks a[href="/tech/understanding-aeron/"] .lang-pill')).toHaveCount(0);
});

test('a translated post switches between its two languages and offers no third', async ({ page }) => {
  for (const [path, lang, other, otherLang] of [
    ['/journal/review-2025/', 'en', '/zh/journal/review-2025/', 'zh-CN'],
    ['/life/miku-symphony-2025/', 'zh-CN', '/ja/life/miku-symphony-2025/', 'ja'],
  ]) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('.lang-switch a')).toHaveCount(2);
    const title = await page.title();
    await expect(page.locator('.meta .llm')).toHaveText('LLM-translated');
    const neighbours = () => page.locator('nav.prevnext a').evaluateAll((links) => links.map((a) => a.getAttribute('href')!.replace(/^\/(zh|ja)\//, '/')));
    const before = await neighbours();
    expect(before.length).toBeGreaterThan(0);
    await page.locator(`.lang-switch a[hreflang="${otherLang}"]`).click();
    await expect(page).toHaveURL(new RegExp(`${other}$`));
    await expect(page.locator('html')).toHaveAttribute('lang', otherLang);
    // Comments are matched by title, so both languages must share it.
    expect(await page.title()).toBe(title);
    await expect(page.locator('.meta .llm')).toHaveText(otherLang === 'ja' ? 'LLM 翻訳' : 'LLM 翻译');
    expect(await neighbours()).toEqual(before);
  }
  await page.goto('/life/how-to-read-a-book/');
  await expect(page.locator('.meta .llm')).toHaveCount(0);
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

test('a locale index lists the same rows as the unprefixed one, untranslated posts at their own URLs', async ({ page }) => {
  const rows = async (path: string) => {
    await page.goto(path);
    return page.locator('main .tracks > li').count();
  };
  const english = await rows('/tech/');
  expect(english).toBeGreaterThan(0);
  expect(await rows('/zh/tech/')).toBe(english);
  expect(await rows('/ja/tech/')).toBe(english);

  // No tech post has a translation, so a listing in another locale links to the
  // unprefixed path instead of a 404 under /zh/ or /ja/.
  await page.goto('/zh/tech/');
  const hrefs = await page.locator('main .tracks > li > a').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  expect(hrefs.filter((h) => !h.startsWith('/tech/'))).toEqual([]);
});

test('a locale list opens the translation when there is one, and the main page when there is none', async ({ page, request }) => {
  const slugs = (hrefs: string[]) => hrefs.map((h) => h.replace(/^\/(zh|ja)\//, '/'));
  for (const [section, locale, translated, untranslated] of [
    ['journal', 'zh', 'journal/review-2025', 'journal/month-refresh-2025-09'],
    ['life', 'ja', 'life/miku-symphony-2025', 'life/how-to-read-a-book'],
  ]) {
    const hrefs = async (path: string) => {
      await page.goto(path);
      return page.locator('main .tracks > li > a').evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
    };
    const main = await hrefs(`/${section}/`);
    const local = await hrefs(`/${locale}/${section}/`);
    expect(slugs(local)).toEqual(main);
    expect(local).toContain(`/${locale}/${translated}/`);
    expect(local).toContain(`/${untranslated}/`);
    for (const href of local) expect((await request.get(href)).status(), href).toBe(200);

    const row = page.locator('main .tracks > li', { has: page.locator(`a[href="/${locale}/${translated}/"]`) });
    await expect(row.locator('.lang-pill')).toHaveCount(0);
  }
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
