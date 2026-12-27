import { expect, test } from "@playwright/test";

const THEME_STORAGE_KEY = "neoThemeVariant.v1";

test("supported theme URL and storage selection persist across navigation", async ({ page }) => {
  await page.goto("/index.html");
  await page.evaluate((key) => window.localStorage.setItem(key, "paper"), THEME_STORAGE_KEY);
  await page.goto("/index.html?theme=mint");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "mint");
  await expect.poll(() => page.evaluate((key) => window.localStorage.getItem(key), THEME_STORAGE_KEY)).toBe("mint");
  await page.getByRole("link", { name: "About" }).first().click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "mint");
  await expect(page).toHaveURL(/about\.html\?theme=mint$/);
});
