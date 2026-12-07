import { test, expect } from "../test-utils";

// Regression test for the Pyodide build of Polars panicking when converting
// filtered or sorted DataFrames with string columns.
// See https://github.com/whitphx/stlite/issues/2101 and
// https://github.com/xlwings/polars-pyodide/issues/3
test.describe("Polars DataFrames", () => {
  // Extended timeout for package installation
  test.setTimeout(180_000);

  test.beforeEach(async ({ page }) => {
    await page.goto("/polars/index.html");

    await expect(page.locator('h1:has-text("Polars Demo")')).toBeVisible({
      timeout: 120_000,
    });
  });

  test("should render filtered and sorted Polars DataFrames", async ({
    page,
  }) => {
    // Wait for the last element of the script so that every element has run.
    await expect(page.getByText("Selected city: Lima")).toBeVisible({
      timeout: 60_000,
    });

    // A failed Polars conversion is shown as an exception element.
    await expect(page.getByTestId("stException")).toHaveCount(0);

    // st.table renders HTML cells, so the filtered and sorted rows,
    // including the struct column, can be checked directly.
    const rows = page.getByTestId("stTable").locator("tbody tr");
    await expect(rows).toHaveCount(3);
    await expect(rows.nth(0)).toContainText("Lima");
    await expect(rows.nth(0)).toContainText("10");
    await expect(rows.nth(0)).toContainText("Peru");
    await expect(rows.nth(1)).toContainText("Paris");
    await expect(rows.nth(1)).toContainText("France");
    await expect(rows.nth(2)).toContainText("Tokyo");
    await expect(rows.nth(2)).toContainText("Japan");

    // st.dataframe and st.write render canvas-based grids.
    await expect(page.getByTestId("stDataFrame")).toHaveCount(2);

    await expect(page.getByTestId("stVegaLiteChart")).toBeVisible();

    await expect(page.getByTestId("stSelectbox")).toBeVisible();
  });
});
