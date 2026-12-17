import { expect, test } from "@playwright/test";

const article = "/writing/how-marcel-connects-a-custom-domain";

test("compare the DNS values for the root domain and www", async ({ page }) => {
  await page.goto(article);
  const records = page.getByRole("group", { name: "Which hostname are you connecting?" });
  const fields = records.locator(".scene:visible dd");
  const target = "d31auj4yjg8n5c.cloudfront.net";
  const root = ["TXT", "_marcel", "marcel-verification=7c92…", "TXT", "_cf-challenge", target, "ALIAS", "@", target];
  await expect(fields).toHaveText(root);
  await records.getByRole("radio", { name: "www.kitkat.blog" }).check();
  await expect(fields).toHaveText(["TXT", "_marcel.www", "marcel-verification=9f13…", "CNAME", "www", target]);
  await page.keyboard.press("ArrowLeft");
  await expect(fields).toHaveText(root);
  await page.getByText("What about MX, CAA and SRV?").click();
  await expect(page.locator("details[open]")).toContainText("email");
  await page.getByText("What if the domain already serves a live site?").click();
  await expect(page.locator("details[open]").last()).toContainText("certificate validation path");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
});

test("compare a DNS alias with an HTTPS redirect", async ({ page }) => {
  await page.goto(article);
  const redirect = page.getByRole("group", { name: /changes in the address bar/ });
  const path = redirect.locator(".scene:visible li");
  await expect(path).toHaveText(["www.kitkat.blog", "IP address", "TLS failed"]);
  await redirect.getByRole("radio", { name: "Both active" }).check();
  await expect(path).toHaveText(["www.kitkat.blog", "HTTPS works", "Blog at www"]);
  await redirect.getByRole("radio", { name: "Redirect on" }).check();
  await expect(path).toHaveText(["www.kitkat.blog", "308 redirect", "kitkat.blog"]);
  await expect(page.locator("pre").filter({ hasText: "308 Permanent Redirect" })).toContainText("https://kitkat.blog/about?ref=home");
});
