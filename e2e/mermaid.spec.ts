// The understanding-aeron post's architecture diagram draws client-side after the
// load event. This check follows a reader's expectations: the fence becomes a
// rendered figure whose drawing sits fully inside the figure's border, and a
// palette or mode redraw keeps it that way. Diagrams zoom with the browser's
// own zoom; the component deliberately adds no zoom of its own.
import { expect, test, type Page } from "@playwright/test"

const ROUTE = "/tech/understanding-aeron/"
// The figure gets no accessible name from the component, so the spec falls
// back to the component's own test id.
const figure = (page: Page) => page.getByTestId("mermaid-diagram").first()
// E2E_SHOT_DIR optionally receives figure screenshots as review evidence.
const SHOT_DIR = process.env.E2E_SHOT_DIR

const collectErrors = (page: Page) => {
  const errors: string[] = []
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text())
  })
  page.on("pageerror", (error) => errors.push(error.message))
  return errors
}

// The drawn diagram must sit inside the figure's border box: no clipped or
// overflowing drawing, in the fitted state or after a redraw.
const fitsInBorder = (page: Page) =>
  figure(page).evaluate((figure) => {
      const svg = figure.querySelector("svg")
      if (!svg) return false
      const f = figure.getBoundingClientRect()
      const s = svg.getBoundingClientRect()
      return s.top >= f.top && s.left >= f.left && s.bottom <= f.bottom && s.right <= f.right
    })

test("diagram renders inside its figure and survives a theme redraw", async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto(ROUTE)

  // Mermaid draws after the load event: the test-id figure only carries an
  // svg once the fence has been swapped for a rendered diagram.
  const fig = figure(page)
  await expect(fig).toBeVisible()
  await expect.poll(() => fitsInBorder(page)).toBe(true)
  if (SHOT_DIR) await fig.screenshot({ path: `${SHOT_DIR}/diagram-fitted.png` })

  await page.evaluate(() => {
    document.documentElement.dataset.theme = "dark"
  })
  await expect(fig).toBeVisible()
  await expect.poll(() => fitsInBorder(page), { timeout: 10_000 }).toBe(true)
  expect(errors).toEqual([])
})

// Posts may fill boxes with their own colors, which stay the same in dark mode.
for (const route of ["/tech/inside-kafka/", ROUTE]) {
  for (const theme of ["light", "dark"]) {
    test(`every box label is readable on its fill: ${route} ${theme}`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem("theme", t), theme)
      await page.goto(route)
      const figures = page.getByTestId("mermaid-diagram")
      await expect(page.locator('pre[data-language="mermaid"]')).toHaveCount(0)
      const count = await figures.count()
      for (let i = 0; i < count; i++) await expect(figures.nth(i).locator("svg")).toBeVisible()
      const labels = await figures.evaluateAll((all) => {
        const lum = (color: string) => {
          const [r, g, b] = color.match(/[\d.]+/g)!.map((c) => Number(c) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
          return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        return all.flatMap((figure) => [...figure.querySelectorAll(".node")]).map((node) => {
          const label = node.querySelector(".nodeLabel p, .nodeLabel, text")!
          const text = lum(getComputedStyle(label).color)
          const fill = lum(getComputedStyle(node.querySelector(".label-container, rect, polygon, path")!).fill)
          return { name: label.textContent, ratio: (Math.max(text, fill) + 0.05) / (Math.min(text, fill) + 0.05) }
        })
      })
      if (SHOT_DIR) await figures.filter({ has: page.locator('[style*="fill:"].label-container') }).first().screenshot({ path: `${SHOT_DIR}/labels-${route.split("/")[2]}-${theme}.png` })
      expect(labels.length).toBeGreaterThan(5)
      expect(labels.filter(({ ratio }) => ratio < 4.5)).toEqual([])
    })
  }
}
