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

test('untranslated post on zh/ja shows fallback notice and preserves post lang', async ({ page }) => {
  await page.goto('/ja/tech/boring-kubernetes/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(page.locator('.lang-fallback')).toBeVisible();
  await expect(page.locator('article.post')).toHaveAttribute('lang', 'en');
});
