import { test, expect } from "@playwright/test";

// App-wide Light/Dark toggle (Task 4): scripted interaction half. Visual
// judgment ("every view reads correctly in both themes") is the human
// checkbox in the spec, not asserted here.

test.describe("with light OS preference and no stored choice", () => {
  test.use({ colorScheme: "light" });

  test("defaults to light theme", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
});

test.describe("with dark OS preference and no stored choice", () => {
  test.use({ colorScheme: "dark" });

  test("defaults to dark theme", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("toggle flips the theme and a reload preserves it", async ({ page }) => {
    await page.goto("/");
    const html = page.locator("html");
    await expect(html).toHaveAttribute("data-theme", "dark");

    await page.getByRole("button", { name: "Light mode" }).click();
    await expect(html).toHaveAttribute("data-theme", "light");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await page.getByRole("button", { name: "Dark mode" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});

// The theme must be right before the first paint, not corrected afterwards.
test.describe("first paint with a light OS preference", () => {
  test.use({ colorScheme: "light" });

  test("is already light without the app's JavaScript", async ({ page }) => {
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.locator("body")).toHaveCSS("background-color", "rgb(250, 249, 245)");
  });

  test("never turns dark while loading, with no console errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    page.on("pageerror", (error) => errors.push(error.message));
    await page.addInitScript(() => {
      const seen: string[] = [];
      Object.assign(window, { seenThemes: seen });
      new MutationObserver((records) => {
        for (const record of records) {
          const theme = (record.target as HTMLElement).dataset.theme;
          if (record.target === document.documentElement && theme) seen.push(theme);
        }
      }).observe(document, { subtree: true, attributes: true, attributeFilter: ["data-theme"] });
    });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Switch to dark mode" })).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => (window as unknown as { seenThemes: string[] }).seenThemes)).not.toContain("dark");
    expect(errors).toEqual([]);
  });

  test("keeps a stored dark choice", async ({ page }) => {
    await page.addInitScript(() => window.localStorage.setItem("guitar-tabs-theme", "dark"));
    await page.route("**/_next/static/**/*.js", (route) => route.abort());
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });
});
