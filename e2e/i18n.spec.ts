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
  await page.goto('/tech/boring-kubernetes/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://azusachino.com/tech/boring-kubernetes/');
  await expect(page.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveCount(0);
  await expect(page.locator('link[rel="alternate"][hreflang="ja"]')).toHaveCount(0);
  await expect(page.locator('.lang-switch a')).toHaveCount(1);
  await expect(page.locator('.lang-switch a')).toHaveText('EN');
  await expect(page.locator('.lang-switch a')).toHaveAttribute('aria-current', 'true');

  for (const path of ['/zh/tech/boring-kubernetes/', '/ja/tech/boring-kubernetes/']) {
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

test('tag and category pages offer only languages that actually exist', async ({ page }) => {
  for (const path of ['/tags/kubernetes/', '/tech/category/practice/']) {
    await page.goto(path);
    await expect(page.locator('.lang-switch a')).toHaveCount(1);
    await expect(page.locator('.lang-switch a')).toHaveText('EN');
    await expect(page.locator('link[rel="alternate"][hreflang="zh-CN"]')).toHaveCount(0);
    await expect(page.locator('link[rel="alternate"][hreflang="ja"]')).toHaveCount(0);
  }
});
