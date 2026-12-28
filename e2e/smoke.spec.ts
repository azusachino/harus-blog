// Smoke check cloned from the playwright-verify skill: the home route renders
// its main landmark without console errors.
import { expect, test } from "@playwright/test"

const ROUTE = "/"

test("first route renders without console errors", async ({ page }) => {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))

  await page.goto(ROUTE)

  await expect(page.getByRole("main")).toBeVisible()
  expect(errors).toEqual([])
})

test("release card shows the newest post's description", async ({ page }) => {
  await page.goto("/")
  const card = page.locator("a.release")
  const description = (await card.locator(".description").innerText()).trim()
  expect(description).not.toBe("")
  if (process.env.E2E_SHOT_DIR) {
    for (const lang of ["zh", "ja"]) {
      await page.goto(`/${lang}/`)
      await page.screenshot({ path: `${process.env.E2E_SHOT_DIR}/home-${lang}.png` })
    }
    await page.goto("/")
  }

  // It is the post's own description, the one its page gives search engines.
  await card.click()
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", description)
})

test("home lists give the title the row and put the date under it; index pages keep one row", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  const boxes = async () => {
    const row = page.locator(".tracks li", { hasText: "Monthly Refresh" }).first()
    return { title: (await row.locator("a").boundingBox())!, meta: (await row.locator(".meta").boundingBox())! }
  }
  await page.goto("/")
  const home = await boxes()
  expect(home.title.height).toBeLessThan(40) // one line
  expect(home.meta.y).toBeGreaterThanOrEqual(home.title.y + home.title.height)
  if (process.env.E2E_SHOT_DIR) await page.screenshot({ path: `${process.env.E2E_SHOT_DIR}/home-lists.png`, fullPage: true })

  await page.goto("/journal/")
  const index = await boxes()
  expect(index.meta.x).toBeGreaterThan(index.title.x + index.title.width)
  expect(index.meta.y).toBeLessThan(index.title.y + index.title.height)
})

test("code block carries a copy button that copies code to clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await page.goto("/tech/understanding-aeron/")

  const copy = page.locator(".code-block [data-copy]").first()
  await expect(copy).toBeVisible()
  await copy.click()
  await expect(copy).toHaveAttribute("data-copied", "true")
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).not.toBe("")
})

test("series catalog links to dedicated album pages with complete tracklists", async ({ page }) => {
  await page.goto("/tech/series/")
  await expect(page.getByRole("heading", { level: 1, name: "Series" })).toBeVisible()
  await expect(page.locator("[data-shelf-section]")).toHaveCount(3)

  // Verify shelf filter chips toggle shelf visibility
  const languagesChip = page.locator('[data-shelf-filter="languages"]')
  await languagesChip.click()
  await expect(page.locator('[data-shelf-section="languages"]')).toBeVisible()
  await expect(page.locator('[data-shelf-section="systems"]')).toBeHidden()

  // Click into the effective-cpp album
  const albumLink = page.locator('a[href="/tech/series/effective-cpp/"]').first()
  await expect(albumLink).toBeVisible()
  await albumLink.click()

  // Verify dedicated album page rendered
  await expect(page).toHaveURL(/\/tech\/series\/effective-cpp\//)
  await expect(page.locator(".track-row")).toHaveCount(8)

  // Navigate to chapter 1
  const ch1Link = page.locator('a[href*="01.accustom"]').first()
  await ch1Link.click()

  // Verify chapter reader back button points to album
  const backToAlbum = page.locator('a[href="/tech/series/effective-cpp/"]').first()
  await expect(backToAlbum).toBeVisible()
})

test("search modal opens via button or shortcut, queries Pagefind, and closes via Escape", async ({ page }) => {
  await page.goto("/")

  const searchBtn = page.locator("[data-search-trigger]").first()
  await expect(searchBtn).toBeVisible()

  // Click search button to open modal
  await searchBtn.click()
  const modal = page.locator("#search-modal")
  await expect(modal).toBeVisible()

  const input = page.locator("#search-input")
  await expect(input).toBeFocused()

  // Type a query that exists across posts
  await input.fill("Kubernetes")
  await page.waitForTimeout(300)
  const results = page.locator("#search-modal .switcher-item")
  await expect(results.first()).toBeVisible({ timeout: 5000 })

  // Press Escape to dismiss
  await page.keyboard.press("Escape")
  await expect(modal).not.toBeVisible()

  // Open via '/' keyboard shortcut
  await page.keyboard.press("/")
  await expect(modal).toBeVisible()
  await expect(input).toBeFocused()

  // Close via Escape
  await page.keyboard.press("Escape")
  await expect(modal).not.toBeVisible()
})
