// The CV header: the PDF button sits at the right end of the name's line.
import { expect, test } from "@playwright/test"

for (const width of [390, 1280]) {
  test(`the PDF button is right-aligned on the name's line at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/cv/")
    const name = (await page.getByRole("heading", { level: 1 }).boundingBox())!
    const button = (await page.getByRole("link", { name: "Download PDF" }).boundingBox())!
    const header = (await page.getByRole("article").boundingBox())!
    expect(Math.abs(name.y + name.height / 2 - (button.y + button.height / 2))).toBeLessThan(6)
    expect(button.x).toBeGreaterThan(name.x + name.width)
    expect(Math.abs(button.x + button.width - (header.x + header.width))).toBeLessThan(2)
    if (process.env.E2E_SHOT_DIR) await page.screenshot({ path: `${process.env.E2E_SHOT_DIR}/cv-top-${width}.png`, fullPage: width === 1280 })
  })
}
