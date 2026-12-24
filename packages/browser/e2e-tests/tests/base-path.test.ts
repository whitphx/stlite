import type { Page } from "@playwright/test";
import { test, expect, FIRST_VIEW_TIMEOUT } from "../test-utils";

async function clickSidebarLink(page: Page, name: string): Promise<void> {
  const link = page.getByTestId("stSidebarNav").getByRole("link", { name });

  // On narrow viewports, the sidebar is collapsed until it is expanded. Its
  // links count as visible even then, because they are only moved off-screen,
  // so the expand button is what tells whether the sidebar is collapsed.
  await expect(link).toBeVisible();
  const expandButton = page.getByTestId("stExpandSidebarButton");
  if (await expandButton.isVisible()) {
    await expandButton.click();
  }

  await link.click();
}

// Regression test for https://github.com/whitphx/stlite/issues/178
test.describe("App served at a path without a trailing slash", () => {
  test.beforeEach(({ baseURL }) => {
    test.skip(
      !baseURL?.startsWith("http"),
      "The URL doesn't change on file: pages",
    );
  });

  test("should keep the main page at the original URL", async ({ page }) => {
    const mainHeading = page.getByRole("heading", { name: "Main page" });

    // http-server serves app.html, a copy of the multipage demo, at "/app".
    // "/app/" is a 404.
    await page.goto("/app");
    await expect(mainHeading).toBeVisible({ timeout: FIRST_VIEW_TIMEOUT });
    await expect(page).toHaveURL("/app");

    await clickSidebarLink(page, "Page1");
    await expect(page.getByRole("heading", { name: "Page 1" })).toBeVisible();
    await expect(page).toHaveURL("/app/Page1");

    await clickSidebarLink(page, "Hello");
    await expect(mainHeading).toBeVisible();
    await expect(page).toHaveURL("/app");

    // The URL that is left in the address bar must still load the app.
    await page.reload();
    await expect(mainHeading).toBeVisible({ timeout: FIRST_VIEW_TIMEOUT });
  });
});
