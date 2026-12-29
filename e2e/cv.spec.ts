// The CV header: the PDF button sits on the birth-date line, and no phone number is published.
import { expect, test } from "@playwright/test"

for (const width of [390, 1280]) {
  test(`the PDF button shares a line with the birth date at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.goto("/cv/")
    const button = page.getByRole("link", { name: "Download PDF" })
    const born = (await page.getByText("1996.09.09").boundingBox())!
    const box = (await button.boundingBox())!
    const middle = born.y + born.height / 2
    expect(middle).toBeGreaterThan(box.y)
    expect(middle).toBeLessThan(box.y + box.height)
    await expect(page.getByRole("main")).not.toContainText(/\+\d{2} ?\d{6,}/)
    if (process.env.E2E_SHOT_DIR) await page.screenshot({ path: `${process.env.E2E_SHOT_DIR}/cv-top-${width}.png` })
  })
}
