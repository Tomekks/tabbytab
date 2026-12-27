import { test, expect } from "@playwright/test";
import { collectConsoleErrors, gotoReady } from "./critique-helpers";

const OLD_ADDRESSES = [
  ["/", "/songs"],
  ["/?song=friction", "/songs?song=friction"],
  ["/studio", "/songs"],
  ["/studio?song=friction", "/songs?song=friction"],
  ["/songs/friction", "/songs?song=friction"],
] as const;

for (const [from, to] of OLD_ADDRESSES) {
  test(`${from} forwards to ${to} in one step`, async ({ request, baseURL }) => {
    const first = await request.get(from, { maxRedirects: 0 });
    expect(first.status()).toBe(307);
    const target = new URL(first.headers()["location"], baseURL);
    expect(target.pathname + target.search).toBe(to);
    const landed = await request.get(to, { maxRedirects: 0 });
    expect(landed.status()).toBe(200);
  });
}

test("an old song link opens that song", async ({ page }) => {
  const { errors } = collectConsoleErrors(page);
  await gotoReady(page, "/songs/friction");
  await expect(page).toHaveURL(/\/songs\?song=friction$/);
  await expect(page.getByRole("heading", { name: "Friction" })).toBeVisible();
  expect(errors, `console errors: ${errors.join("\n")}`).toEqual([]);
});

test("sidebar links and the title stay within Songs", async ({ page }) => {
  const { errors } = collectConsoleErrors(page);
  await gotoReady(page, "/songs");
  const link = page.getByRole("navigation", { name: "Songs" }).getByRole("link", { name: /Friction/ });
  await expect(link).toHaveAttribute("href", "/songs?song=friction");
  await link.click();
  await expect(page).toHaveURL(/\/songs\?song=friction$/);
  await page.locator("header").getByRole("link", { name: "TabbyTab" }).click();
  await expect(page).toHaveURL(/\/songs$/);
  expect(errors, `console errors: ${errors.join("\n")}`).toEqual([]);
});
