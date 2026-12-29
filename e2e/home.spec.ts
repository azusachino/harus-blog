// The home page: headline, palette swatches, and shelves of sleeves.
import { expect, test } from "@playwright/test"

const LABELS = { "": "EN", "zh/": "中文", "ja/": "日本語" }

test("a swatch repaints the site, the header pill follows, and a reload keeps it", async ({ page }) => {
  await page.goto("/")
  const swatches = page.getByRole("group", { name: "Palette" })
  await expect(swatches.getByRole("button", { name: "I. Allegro", exact: true })).toHaveAttribute("aria-pressed", "true")
  const sakura = swatches.getByRole("button", { name: "III. Allegretto grazioso" })
  await sakura.click()
  await expect(page.locator("html")).toHaveAttribute("data-palette", "sakura")
  await expect(page.locator("[data-palette-name]")).toHaveText("III. Allegretto grazioso")
  await page.reload()
  await expect(sakura).toHaveAttribute("aria-pressed", "true")
  // The pill moves the swatches as well.
  await page.locator("[data-shuffle]").click()
  await expect(sakura).toHaveAttribute("aria-pressed", "false")
})

for (const [path, own] of Object.entries(LABELS)) {
  test(`/${path} labels every post that is not in the page's language, and no other`, async ({ page }) => {
    await page.goto(`/${path}`)
    const links = page.locator(".shelf li a, a.release")
    const found = await links.evaluateAll((all) =>
      all.map((a) => ({ lang: a.querySelector(".title")!.getAttribute("lang")!, pill: a.querySelector(".lang-pill")?.textContent ?? null })),
    )
    expect(found.length).toBeGreaterThan(20)
    const label = (lang: string) => (lang.startsWith("zh") ? "中文" : lang.startsWith("ja") ? "日本語" : "EN")
    for (const { lang, pill } of found) expect(pill).toBe(label(lang) === own ? null : label(lang))
  })

  for (const width of [390, 1280, 1600]) {
    test(`/${path} fits a ${width}px window and loads its images`, async ({ page }) => {
      const failed: string[] = []
      page.on("response", (r) => {
        if (r.status() >= 400 && r.url().startsWith(new URL(page.url()).origin)) failed.push(r.url())
      })
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`/${path}`)
      await expect(page.getByRole("heading", { level: 1 })).toBeInViewport()
      // clip hides overflow from scrollWidth, so try to scroll instead.
      await page.evaluate(() => window.scrollTo(500, 0))
      expect(await page.evaluate(() => window.scrollX)).toBe(0)
      // Covers load lazily: bring each one into view and wait for its pixels.
      const covers = page.locator(".sleeve img")
      expect(await covers.count()).toBeGreaterThan(20)
      for (const cover of await covers.all()) {
        await cover.scrollIntoViewIfNeeded()
        await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeTruthy()
      }
      await page.evaluate(() => {
        for (const row of document.querySelectorAll(".shelf ul")) row.scrollLeft = 0
        window.scrollTo(0, 0)
      })
      if (process.env.E2E_SHOT_DIR) await page.screenshot({ path: `${process.env.E2E_SHOT_DIR}/home-${path.replace("/", "") || "en"}-${width}.png`, fullPage: true })
      expect(failed).toEqual([])
    })
  }
}

test("Currently links names inside an entry", async ({ page }) => {
  await page.goto("/currently/")
  const entry = page.getByRole("main").getByRole("listitem").filter({ hasText: "Agent harnesses" })
  await expect(entry).toContainText("Agent harnesses (nahida & asobi)")
  await expect(entry.getByRole("link", { name: "nahida" })).toHaveAttribute("href", "https://github.com/azusachino/nahida")
  await expect(entry.getByRole("link", { name: "asobi" })).toHaveAttribute("href", "https://github.com/azusachino/asobi")
})

test("Currently runs newest first, and home shows the newest of each section", async ({ page }) => {
  await page.goto("/currently/")
  const newest: string[] = []
  for (const deck of await page.locator(".deck").all()) {
    const dates = await deck.locator(".stamp").allInnerTexts()
    expect(dates).toEqual([...dates].sort().reverse())
    newest.push((await deck.locator(".value").first().innerText()).trim())
  }
  expect(newest).toHaveLength(3)
  await page.goto("/")
  const home = page.locator(".currently-strip li")
  await expect(home).toHaveCount(3)
  for (const [i, value] of newest.entries()) await expect(home.nth(i)).toContainText(value)
})
