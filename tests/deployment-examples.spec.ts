import { expect, test } from "@playwright/test";

const post = "/writing/what-happens-when-you-click-deploy";

test("compare the selected revision and the outcomes of an import", async ({ page }) => {
  await page.goto(post);
  const revision = page.getByRole("group", { name: "Which heading will Marcel build?" });
  await revision.getByRole("radio", { name: "After a new push" }).check();
  const headings = revision.locator(".scene:visible b");
  await expect(headings).toHaveText(["Karthik’s notes", "Karthik Nadar"]);

  const saved = page.getByRole("group", { name: "What did PostgreSQL save?" });
  await saved.getByRole("radio", { name: "Write fails" }).check();
  const records = saved.locator(".scene:visible b");
  await expect(records).toHaveText(["Nothing saved", "Nothing saved"]);
  await saved.getByRole("radio", { name: "Retry" }).check();
  await expect(records).toHaveText(["blog", "blog-1 · queued"]);
});

test("a job can keep waiting after SQS removes its message", async ({ page }) => {
  await page.goto(post);
  const queue = page.getByRole("group", { name: "Two slots, three deployments" });
  const state = queue.locator(".scene:visible");
  const messages = state.locator(".queue-messages code");
  const statuses = state.locator(".queue-ledger b");
  const slots = state.locator(".queue-slots b");
  await expect(messages).toHaveText(["blog-1", "docs-1", "shop-1"]);
  await queue.getByRole("radio", { name: "2" }).check();
  await expect(slots).toHaveText(["blog-1"]);
  await queue.getByRole("radio", { name: "3" }).check();
  await expect(messages).toHaveText(["shop-1"]);
  await expect(statuses).toHaveText(["building", "queued", "queued"]);
  await page.keyboard.press("ArrowRight");
  await expect(messages).toHaveCount(0);
  await expect(statuses).toHaveText(["building", "queued", "building"]);
  await expect(slots).toHaveText(["blog-1", "shop-1"]);
  await page.keyboard.press("ArrowRight");
  await expect(messages).toHaveText(["docs-1"]);
  await expect(slots).toHaveText(["shop-1"]);
  await page.keyboard.press("ArrowRight");
  await expect(slots).toHaveText(["docs-1", "shop-1"]);
  await expect(messages).toHaveCount(0);
});

test("compare the response type and production and preview headings", async ({ page }) => {
  await page.goto(post);
  const request = page.getByRole("group", { name: "What does the reader get back?" });
  const response = request.locator(".scene:visible li");
  await expect(response).toHaveText(["GET /", "Blog · v1", "Next.js", "HTML page"]);
  await request.getByRole("radio", { name: "RSS feed" }).check();
  await expect(response).toHaveText(["GET /rss.xml", "Blog · v1", "Next.js", "XML feed"]);

  const address = page.getByRole("group", { name: "Open the blog after the edit" });
  const route = address.locator(".scene:visible li");
  await address.getByRole("radio", { name: "Preview link" }).check();
  await expect(route).toHaveText(["Preview link", "deploy-blog-2", "Blog · v2", "Karthik’s notes"]);
  await address.getByRole("radio", { name: "Live address" }).check();
  await expect(route).toHaveText(["Profile link", "production", "Blog · v1", "Karthik Nadar"]);
  await expect(request.getByRole("radio", { name: "RSS feed" })).toBeChecked();
});

test("promotion changes the live version only after a successful production build", async ({ page }) => {
  await page.goto(post);
  const promotion = page.getByRole("group", { name: "What do readers see after I click Promote?" });
  const links = promotion.locator(".scene:visible .example-pair > div");
  const preview = ["Preview → v2", "Karthik’s notes", "preview.example"];
  const original = ["Production → v1", "Karthik Nadar", "blog.example"];
  await expect(links.first().locator("*")).toHaveText(preview);
  await expect(links.last().locator("*")).toHaveText(original);
  await promotion.getByRole("radio", { name: "Ready" }).check();
  await expect(links.first().locator("*")).toHaveText(preview);
  await expect(links.last().locator("*")).toHaveText(["Production → v3", "Karthik’s notes", "blog.example"]);
  await promotion.getByRole("radio", { name: "Failed" }).check();
  await expect(links.last().locator("*")).toHaveText(original);
  await expect(links.first().locator("*")).toHaveText(preview);
});

test("rollback reuses version 1 and resume leaves it live", async ({ page }) => {
  await page.goto(post);
  const rollback = page.getByRole("group", { name: "Where does the production link point?" });
  const scene = rollback.locator(".scene:visible");
  const versions = scene.locator(".release-versions > div");
  const live = versions.filter({ hasText: "← production" });
  const preview = versions.filter({ hasText: "← preview" });
  await expect(live.locator("b")).toHaveText("v3");
  await rollback.getByRole("radio", { name: "Roll back" }).check();
  await expect(live.locator("b")).toHaveText("v1");
  await expect(preview.locator("b")).toHaveText("v2");
  await expect(versions.locator("b")).toHaveText(["v1", "v2", "v3"]);
  await expect(scene.locator("small")).toHaveText("Automatic updates paused");
  await page.keyboard.press("ArrowRight");
  await expect(rollback.getByRole("radio", { name: "Resume" })).toBeChecked();
  await expect(live.locator("b")).toHaveText("v1");
  await expect(scene.locator("small")).toHaveText("Automatic updates enabled");
});
