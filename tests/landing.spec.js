import { expect, test } from "@playwright/test";

test("renders the complete product story and navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Growth work, in one rhythm/i })).toBeVisible();
  await expect(page.getByRole("tab")).toHaveCount(5);
  await expect(page.getByText("AI creation connection planned")).toBeAttached();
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

test("presents a compact, accessible product showcase", async ({ page }) => {
  await page.goto("/#features");
  const tabs = page.getByRole("tab");
  await expect(tabs).toHaveCount(5);
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  await tabs.nth(2).click();
  await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('[data-feature-panel="2"]')).toHaveAttribute("aria-hidden", "false");
  await expect(page.locator('[data-feature-panel="2"] img')).toHaveAttribute("src", "/wave-showcase-plan-content.png");
  await tabs.nth(2).press("ArrowRight");
  await expect(tabs.nth(3)).toBeFocused();
  await expect(tabs.nth(3)).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Next feature" }).click();
  await expect(tabs.nth(4)).toHaveAttribute("aria-selected", "true");
});

test("autoplays the showcase and pauses for visitor attention", async ({ page }) => {
  await page.goto("/#features");
  const showcase = page.locator("[data-showcase]");
  const tabs = page.getByRole("tab");
  await expect(tabs.nth(0)).toHaveAttribute("aria-selected", "true");
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true", { timeout: 7500 });
  await showcase.hover();
  await page.waitForTimeout(6800);
  await expect(tabs.nth(1)).toHaveAttribute("aria-selected", "true");
  await page.getByRole("button", { name: "Next feature" }).click();
  await expect(tabs.nth(2)).toHaveAttribute("aria-selected", "true");
});

test("keeps screenshots proportional and typography readable", async ({ page }) => {
  await page.goto("/");
  const styles = await page.evaluate(() => {
    const computed = (selector) => getComputedStyle(document.querySelector(selector));
    const showcaseImage = document.querySelector(".showcase-slide img");
    return {
      heroWeight: Number(computed("h1").fontWeight),
      sectionWeight: Number(computed(".section-heading h2").fontWeight),
      descriptionWeight: Number(computed(".showcase-copy p").fontWeight),
      showcaseRatioDifference: Math.abs((showcaseImage.clientWidth / showcaseImage.clientHeight) - (showcaseImage.naturalWidth / showcaseImage.naturalHeight)),
      showcaseObjectFit: computed(".showcase-slide img").objectFit,
      navBackground: computed(".nav-shell").backgroundColor,
      navBackdrop: computed(".nav-shell").backdropFilter,
      contactBackground: computed(".contact-section").backgroundColor,
    };
  });
  expect(styles.heroWeight).toBeGreaterThanOrEqual(600);
  expect(styles.sectionWeight).toBeGreaterThanOrEqual(600);
  expect(styles.descriptionWeight).toBeGreaterThanOrEqual(400);
  expect(styles.showcaseRatioDifference).toBeLessThan(0.02);
  expect(styles.showcaseObjectFit).toBe("contain");
  expect(styles.navBackground).not.toBe("rgba(0, 0, 0, 0)");
  expect(styles.navBackdrop).toContain("blur");
  expect(styles.contactBackground).toBe("rgb(22, 60, 57)");
  await expect(page.getByRole("heading", { name: "Could WAVE fit your workflow?" })).toBeVisible();
  await expect(page.locator(".contact-headline-wordmark img")).toHaveAttribute("src", "/brand/wave-momentum-lockup-light.svg");
  await expect(page.locator(".contact-wordmark")).toHaveCount(0);
  await expect(page.locator(".contact-watermark")).toHaveCount(0);
});
