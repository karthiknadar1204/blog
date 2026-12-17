import { expect, test, type Page } from "@playwright/test";

const first = "/writing/what-happens-when-you-click-deploy";
const second = "/writing/what-happens-when-500-users-click-deploy";

function example(page: Page, name: string) {
  const group = page.getByRole("group", { name, exact: true });
  const pick = (label: string) => group.getByRole("radio", { name: label, exact: true }).check();
  return { pick, scene: group.locator(".scene:visible") };
}

test("follow the series and compare queued jobs with SQS messages", async ({ page }) => {
  await page.goto(first);
  await page.getByRole("link", { name: /500 users click Deploy/ }).click();
  await expect(page).toHaveURL(second);
  const { scene, pick } = example(page, "Where are the 500 deployments?");
  const counts = scene.locator(".count-grids b");
  const slots = scene.locator(".burst-slots b");
  await expect(counts).toHaveText(["500", "500"]);
  await pick("2");
  await expect(counts).toHaveText(["498", "498"]);
  await expect(slots).toHaveText(["Job 1", "Job 2"]);
  await page.keyboard.press("ArrowRight");
  await expect(counts).toHaveText(["0", "498"]);
  await pick("4");
  await expect(counts).toHaveText(["1", "498"]);
  await expect(slots).toHaveText(["Free", "Job 2"]);
  await pick("5");
  await expect(counts).toHaveText(["0", "497"]);
  await expect(slots).toHaveText(["Job 3", "Job 2"]);
  await page.getByRole("link", { name: "the first post" }).click();
  await expect(page).toHaveURL(first);
});

test("capacity changes the wait until the owner limit applies", async ({ page }) => {
  await page.goto(second);
  const { scene, pick } = example(page, "How long would 500 deployments take?");
  const timings = scene.locator("b");
  await expect(timings).toHaveText(["2 of 2", "8h 18m", "8h 20m"]);
  await pick("10 slots");
  await expect(timings).toHaveText(["10 of 10", "1h 38m", "1h 40m"]);
  await pick("50 slots");
  await expect(timings).toHaveText(["50 of 50", "18m", "20m"]);
  await pick("1 owner");
  await expect(timings).toHaveText(["1 of 50", "16h 38m", "16h 40m"]);
});

test("query comparison matches the three owners in the PostgreSQL example", async ({ page }) => {
  await page.goto(second);
  const { scene, pick } = example(page, "Who gets the second slot?");
  const selection = scene.locator(".selected-jobs b");
  const slots = scene.locator(".burst-slots b");
  await expect(selection).toHaveText("1 and 2");
  await expect(slots).toHaveText(["Job 1", "Free"]);
  await pick("Today");
  await expect(selection).toHaveText("1 and 101");
  await expect(slots).toHaveText(["Job 1", "Job 101"]);
  await pick("Job 1 ends");
  await expect(selection).toHaveText("2");
  await expect(slots).toHaveText(["Job 2", "Job 101"]);
  await page.getByText("Try the 102 jobs in PostgreSQL").click();
  await expect(page.locator("details[open] pre")).toContainText("generate_series(1, 102)");
});

test("compare the four delivery paths and recover a lost invocation", async ({ page }) => {
  await page.goto(second);
  const designs = example(page, "Who decides when a build can start?");
  const path = designs.scene.locator("li");
  await expect(path).toHaveText(["Save job", "SQS", "Start checks slots", "Fargate"]);
  await designs.pick("B");
  await expect(path).toHaveText(["Save job", "SQS", "Free worker polls", "Fargate"]);
  await designs.pick("C");
  await expect(path).toHaveText(["Save job", "Reserve in SQL", "SQS", "Start", "Fargate"]);
  await designs.pick("D");
  await expect(path).toHaveText(["Save job", "Reserve in SQL", "Invoke Start", "Fargate"]);

  const retry = example(page, "A proposed retry for job 3");
  const state = retry.scene.locator("b");
  await expect(state).toHaveText(["Reserved", "Never called"]);
  await retry.pick("Timeout");
  await expect(state).toHaveText(["Expired", "Never called"]);
  await retry.pick("Retry");
  await expect(retry.scene).toContainText("Job 3 · token B");
  await expect(state).toHaveText(["Reserved", "Called with B"]);
  await retry.pick("Claim");
  await expect(state).toHaveText(["Preparing", "Claimed with B"]);
  await expect(designs.scene).toContainText("Invoke Start");
});
