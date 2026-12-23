import type { Locator, Page } from "@playwright/test";
import { test, expect, FIRST_VIEW_TIMEOUT } from "../test-utils";

/** Count the pixels of an element that are (nearly) pure red. */
async function countRedPixels(page: Page, target: Locator): Promise<number> {
  const png = (await target.screenshot()).toString("base64");
  // Decoded in the page because Playwright has no PNG decoder.
  return page.evaluate(async (base64) => {
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();

    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);

    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let count = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 200 && data[i + 1] < 60 && data[i + 2] < 60) {
        count++;
      }
    }
    return count;
  }, png);
}

test.describe("st.pydeck_chart", () => {
  test.skip(
    ({ browserName }) => browserName === "firefox",
    "Headless Firefox has no WebGL in the Playwright Docker image CI uses",
  );

  test.beforeEach(async ({ page }) => {
    await page.goto("/pydeck/index.html");

    await expect(page.locator('h1:has-text("PyDeck Demo")')).toBeVisible({
      timeout: FIRST_VIEW_TIMEOUT,
    });
  });

  // Regression test for deck.gl failing to draw when the bundle has two
  // versions of luma.gl. The canvas still exists then, so check what is drawn.
  // Only Chromium failed that way, not WebKit.
  test("should draw the layer", async ({ page }) => {
    const chart = page.getByTestId("stDeckGlJsonChart");
    await expect(chart).toBeVisible();

    await expect
      .poll(() => countRedPixels(page, chart), {
        message: "The red circle of the ScatterplotLayer should be drawn",
      })
      .toBeGreaterThan(1000);

    await expect(page.getByTestId("stException")).toHaveCount(0);
  });
});
