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

test("presents current WAVE product views without interactive chrome", async ({ page }) => {
  await page.goto("/#features");
  await expect(page.getByRole("tab")).toHaveCount(0);
  await expect(page.locator(".hero-product img")).toHaveAttribute("src", "/wave-overview-sidebar-bottom.png");
  await expect(page.locator(".feature-product img")).toHaveAttribute("src", "/wave-content-studio-sidebar-bottom.png");
  await expect(page.locator(".frame-bar")).toHaveCount(0);
});

test("keeps screenshots proportional and typography readable", async ({ page }) => {
  await page.goto("/");
  const styles = await page.evaluate(() => {
    const computed = (selector) => getComputedStyle(document.querySelector(selector));
    const overview = document.querySelector(".hero-product img");
    const contentStudio = document.querySelector(".feature-product img");
    return {
      heroWeight: Number(computed("h1").fontWeight),
      sectionWeight: Number(computed(".section-heading h2").fontWeight),
      descriptionWeight: Number(computed(".feature-item p").fontWeight),
      overviewRatioDifference: Math.abs((overview.clientWidth / overview.clientHeight) - (overview.naturalWidth / overview.naturalHeight)),
      contentRatioDifference: Math.abs((contentStudio.clientWidth / contentStudio.clientHeight) - (contentStudio.naturalWidth / contentStudio.naturalHeight)),
      overviewObjectFit: computed(".hero-product img").objectFit,
      overviewWidth: overview.clientWidth,
      contentWidth: contentStudio.clientWidth,
      overviewCenterOffset: Math.abs((overview.getBoundingClientRect().left + overview.clientWidth / 2) - window.innerWidth / 2),
      contentCenterOffset: Math.abs((contentStudio.getBoundingClientRect().left + contentStudio.clientWidth / 2) - window.innerWidth / 2),
      contactBackground: computed(".contact-section").backgroundColor,
    };
  });
  expect(styles.heroWeight).toBeGreaterThanOrEqual(600);
  expect(styles.sectionWeight).toBeGreaterThanOrEqual(600);
  expect(styles.descriptionWeight).toBeGreaterThanOrEqual(400);
  expect(styles.overviewRatioDifference).toBeLessThan(0.02);
  expect(styles.contentRatioDifference).toBeLessThan(0.02);
  expect(styles.overviewObjectFit).toBe("fill");
  expect(styles.overviewWidth).toBeLessThanOrEqual(900);
  expect(styles.contentWidth).toBeLessThanOrEqual(760);
  expect(styles.overviewCenterOffset).toBeLessThan(2);
  expect(styles.contentCenterOffset).toBeLessThan(2);
  expect(styles.contactBackground).toBe("rgb(22, 60, 57)");
});
