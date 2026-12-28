// The home page's falling song cards, as a visitor meets them: they stay out of
// the content, stop when pointed at or paused, and open their video in one click.
import { expect, test, type Locator, type Page } from "@playwright/test"

const SHOT_DIR = process.env.E2E_SHOT_DIR
const flying = (page: Page) => page.locator("[data-gutter] [data-meteor]")
const topOf = async (card: Locator) => (await card.boundingBox())!.y
const moves = async (page: Page, card: Locator) => {
  const before = await topOf(card)
  await page.waitForTimeout(400)
  return Math.abs((await topOf(card)) - before) > 1
}

for (const width of [1440, 1920]) {
  test(`cards fall beside the content at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/")
    await expect.poll(() => flying(page).count(), { timeout: 15_000 }).toBeGreaterThanOrEqual(2)
    expect(await moves(page, flying(page).first())).toBe(true)

    const main = (await page.getByRole("main").boundingBox())!
    for (const card of await flying(page).all()) {
      const box = (await card.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(width)
      expect(box.x + box.width <= main.x || box.x >= main.x + main.width).toBe(true)
    }
    if (SHOT_DIR) {
      for (const theme of ["light", "dark"]) {
        await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme)
        await page.waitForTimeout(3000)
        await page.screenshot({ path: `${SHOT_DIR}/meteors-${width}-${theme}.png` })
      }
    }
  })
}

test("a card stops under the pointer, shows its title and opens the video in one click", async ({ page, context }) => {
  await context.route("https://www.youtube.com/**", (route) => route.fulfill({ body: "video" }))
  await page.setViewportSize({ width: 1920, height: 900 })
  await page.goto("/")
  const link = flying(page).first()
  await expect(link).toBeAttached()
  // Pin the card: `first()` could mean another one after a later launch.
  await link.evaluate((el) => (el.id = "caught"))
  const card = page.locator("#caught")
  await expect.poll(() => topOf(card), { timeout: 15_000 }).toBeGreaterThan(250)

  const box = (await card.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + 40)
  await expect(card).toHaveClass(/held/)
  expect(await moves(page, card)).toBe(false)
  await expect(card.locator(".caption")).toHaveCSS("opacity", "1")
  if (SHOT_DIR) await page.screenshot({ path: `${SHOT_DIR}/meteors-hover.png` })

  const popup = page.waitForEvent("popup")
  await page.mouse.down()
  await page.mouse.up()
  expect((await popup).url()).toBe(await card.getAttribute("href"))

  // Back on the page, the clicked card falls again once the pointer leaves it.
  await page.bringToFront()
  await page.mouse.move(960, 300)
  await expect(card).not.toHaveClass(/held/)
  expect(await moves(page, card)).toBe(true)

  // Keyboard focus holds a card as well.
  await page.keyboard.press("Tab")
  await card.focus()
  await expect(card).toHaveClass(/held/)
})

test("the button stops every card, and a reload keeps them stopped", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 900 })
  await page.goto("/")
  await expect(flying(page).first()).toBeAttached()
  await page.getByRole("button", { name: "Pause falling songs" }).click()
  expect(await moves(page, flying(page).first())).toBe(false)

  await page.reload()
  const play = page.getByRole("button", { name: "Play falling songs" })
  await expect(play).toBeVisible()
  await page.waitForTimeout(1500)
  await expect(flying(page)).toHaveCount(0)
  await play.click()
  await expect(flying(page).first()).toBeAttached()
})

test("reduced motion hangs the cards still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setViewportSize({ width: 1920, height: 900 })
  await page.goto("/")
  await expect(flying(page)).toHaveCount(4)
  expect(await moves(page, flying(page).first())).toBe(false)
  await expect(page.locator("[data-meteor-toggle]")).toBeHidden()
})

test("narrow windows and article pages have none", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto("/")
  await page.waitForTimeout(1500)
  await expect(flying(page)).toHaveCount(0)
  await expect(page.locator("[data-meteor-toggle]")).toBeHidden()

  await page.setViewportSize({ width: 1920, height: 900 })
  await page.goto("/tech/understanding-aeron/")
  await expect(page.locator("[data-meteors]")).toHaveCount(0)
})
