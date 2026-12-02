import { expect, test } from "@playwright/test";

test("renders the complete product story and navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Growth work, in one rhythm/i })).toBeVisible();
  await expect(page.locator(".feature-item")).toHaveCount(5);
  await expect(page.getByText("AI-powered assistance")).toContainText("Planned");
  await expect(page.locator(".audience-grid article")).toHaveCount(4);
  if (page.viewportSize().width < 740) await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("link", { name: "Features", exact: true }).filter({ visible: true }).click();
  await expect(page.locator("#features")).toBeInViewport();
});

test("form validates and handles a successful enquiry", async ({ page }) => {
  await page.route("**/api/enquiry", async (route) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) }));
  await page.goto("/#contact");
  await page.getByLabel("Name", { exact: true }).fill("Vishal Dudhal");
  await page.getByLabel("Work Email").fill("vishal@example.com");
  await page.getByLabel("Company Name").fill("Webster Solutions");
  await page.getByLabel("Message").fill("We would like to understand how WAVE fits our team.");
  await page.getByRole("button", { name: /Send Enquiry/ }).click();
  await expect(page.getByRole("status")).toHaveText("Thanks. Your enquiry is with the WAVE team.");
});

test("has no horizontal overflow", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
});

test("uses fitted screenshot frames and readable typography", async ({ page }) => {
  await page.goto("/");
  const styles = await page.evaluate(() => {
    const computed = (selector) => getComputedStyle(document.querySelector(selector));
    const overview = document.querySelector(".screenshot-overview");
    const planner = document.querySelector(".screenshot-planner");
    return {
      heroWeight: Number(computed("h1").fontWeight),
      sectionWeight: Number(computed(".statement h2").fontWeight),
      descriptionWeight: Number(computed(".feature-item p").fontWeight),
      overviewClipped: overview.scrollHeight > overview.clientHeight,
      plannerClipped: planner.scrollHeight > planner.clientHeight,
      overviewOverflow: computed(".screenshot-overview").overflow,
      plannerOverflow: computed(".screenshot-planner").overflow,
    };
  });
  expect(styles.heroWeight).toBeGreaterThanOrEqual(600);
  expect(styles.sectionWeight).toBeGreaterThanOrEqual(600);
  expect(styles.descriptionWeight).toBeGreaterThanOrEqual(500);
  expect(styles.overviewClipped).toBeTruthy();
  expect(styles.plannerClipped).toBeTruthy();
  expect(styles.overviewOverflow).toBe("hidden");
  expect(styles.plannerOverflow).toBe("hidden");
});
