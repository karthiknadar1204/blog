import { expect, test } from "@playwright/test";

const article = "/writing/how-marcel-connects-a-custom-domain";

test("distinguish the ownership record, CloudFront challenge and routing target", async ({ page }) => {
  await page.goto(article);
  const records = page.getByRole("group", { name: "What did I enter at Hostinger?" });
  const fields = records.locator(".scene:visible dd");
  await expect(fields).toHaveText(["TXT", "_marcel", "marcel-verification=7c92…"]);
  await records.getByRole("radio", { name: "CloudFront" }).check();
  const target = "d31auj4yjg8n5c.cloudfront.net";
  await expect(fields).toHaveText(["TXT", "_cf-challenge", target]);
  await page.keyboard.press("ArrowRight");
  await expect(fields).toHaveText(["ALIAS", "@", target]);
  await page.getByText("What if the domain already serves a live site?").click();
  await expect(page.locator("details[open]")).toContainText("certificate validation path");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("compare a DNS alias with an HTTPS redirect", async ({ page }) => {
  await page.goto(article);
  const redirect = page.getByRole("group", { name: /open the www address/ });
  const path = redirect.locator(".scene:visible li");
  await expect(path).toHaveText(["www.kitkat.blog", "IP address", "TLS failed"]);
  await redirect.getByRole("radio", { name: "Both active" }).check();
  await expect(path).toHaveText(["www.kitkat.blog", "HTTPS works", "Blog at www"]);
  await redirect.getByRole("radio", { name: "Redirect on" }).check();
  await expect(path).toHaveText(["www.kitkat.blog", "308 redirect", "kitkat.blog"]);
  await expect(page.locator("pre").filter({ hasText: "308 Permanent Redirect" })).toContainText("https://kitkat.blog/about?ref=home");
});
