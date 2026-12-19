import { expect, test } from "@playwright/test";

test("navigate the site and keep a theme choice across reloads", async ({ page, colorScheme }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${colorScheme}\\b`));
  await page.getByRole("button", { name: "Toggle color theme" }).click();
  const changed = colorScheme === "light" ? /\bdark\b/ : /\blight\b/;
  await expect(page.locator("html")).toHaveClass(changed);
  await page.reload();
  await expect(page.locator("html")).toHaveClass(changed);

  const nav = page.getByRole("navigation", { name: "Main" });
  await expect(nav.getByRole("link")).toHaveText(["Writing", "About"]);
  for (const name of ["About", "Writing"]) {
    await nav.getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
});

test("the Vercel series shows all three links in reading order", async ({ page }) => {
  await page.goto("/");
  const series = page.getByRole("region", { name: "Vercel" });
  const posts = series.getByRole("listitem").getByRole("link");
  await expect(posts).toHaveCount(3);
  for (const [index, slug] of [
    "what-happens-when-you-click-deploy",
    "what-happens-when-500-users-click-deploy",
    "how-marcel-connects-a-custom-domain",
  ].entries()) {
    await expect(posts.nth(index)).toBeVisible();
    await expect(posts.nth(index)).toHaveAttribute("href", "/writing/" + slug);
  }
  await series.getByRole("link", { name: "Vercel" }).click();
  await expect(page).toHaveURL("/#vercel");
  await expect(posts.last()).toBeVisible();
});

test("the archive and RSS feed list the same posts", async ({ page, request }) => {
  await page.goto("/");
  const feed = await request.get("/rss.xml");
  expect(feed.ok()).toBe(true);
  expect(feed.headers()["content-type"]).toContain("application/rss+xml");
  const paths = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (!doc.querySelector("rss > channel > title")) throw new Error("Invalid feed");
    return Array.from(doc.querySelectorAll("item > link"), link => new URL(link.textContent!).pathname);
  }, await feed.text());

  const links = page.locator("main a[href^='/writing/']");
  const archive = await links.evaluateAll(items => items.map(link => link.getAttribute("href")));
  expect(archive.sort()).toEqual(paths.sort());
  if (paths.length === 0) {
    await expect(page.getByText("No posts yet.")).toBeVisible();
    return;
  }

  await links.first().click();
  await expect(page.locator("article h1")).toBeVisible();
  await page.getByRole("link", { name: "All writing" }).click();
  await expect(page).toHaveURL("/");
});

test("missing posts return 404 and link back to the index", async ({ page }) => {
  const response = await page.goto("/writing/__missing__");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "Back to writing" }).click();
  await expect(page).toHaveURL("/");
});
