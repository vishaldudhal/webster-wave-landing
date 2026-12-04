import { chromium } from "@playwright/test";

const appUrl = process.env.WAVE_APP_URL || "http://127.0.0.1:5173";
const output = new URL("../public/", import.meta.url);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });

const capture = async (name) => {
  await page.waitForTimeout(180);
  await page.screenshot({ path: new URL(name, output).pathname, animations: "disabled" });
};

try {
  await page.goto(appUrl, { waitUntil: "networkidle" });
  await page.locator("#loginName").fill("Vishal Dudhal");
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("heading", { name: "Overview", exact: true }).waitFor();

  const briefing = page.locator(".modal.briefing");
  if (await briefing.isVisible()) await page.getByRole("button", { name: "Dismiss", exact: true }).click();
  await capture("wave-showcase-overview.png");

  await page.evaluate(() => {
    const key = "growth30.planner.v1";
    const state = JSON.parse(localStorage.getItem(key));
    state.settings.reminderEnabled = true;
    state.settings.reminderTime = "00:00";
    localStorage.setItem(key, JSON.stringify(state));
    Object.keys(localStorage).filter((item) => item.toLowerCase().includes("dismiss")).forEach((item) => localStorage.removeItem(item));
  });
  await page.reload({ waitUntil: "networkidle" });
  await briefing.waitFor({ state: "visible" });
  await capture("wave-showcase-briefing.png");
  await page.getByRole("button", { name: "Dismiss", exact: true }).click();

  await page.getByRole("button", { name: /New activity/ }).click();
  await page.getByRole("button", { name: /Plan Content/ }).click();
  await page.locator("#activityTopic").fill("A steadier way to run growth work");
  await page.locator("#contentFormat").selectOption("Carousel");
  await page.locator("#activityCategory").selectOption("Brand Awareness");
  await capture("wave-showcase-plan-content.png");

  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.locator('[data-publish-channel="Instagram"]').check();
  await page.locator('[data-publish-channel="LinkedIn"]').check();
  await page.locator('[data-publish-channel="Website"]').check();
  await capture("wave-showcase-publishing.png");

  await page.getByRole("button", { name: "Back", exact: true }).click();
  await page.getByRole("button", { name: "Cancel", exact: true }).click();
  await page.evaluate(() => {
    const key = "growth30.planner.v1";
    const state = JSON.parse(localStorage.getItem(key));
    const item = state.activities.find((activity) => activity.kind === "content");
    item.title = "A steadier way to run growth work";
    item.topic = item.title;
    item.contentFormat = "Carousel";
    item.category = "Brand Awareness";
    item.contentStatus = "Ready for Review";
    item.generationStatus = "ready";
    item.contentOutput = {
      title: "Consistency creates momentum",
      body: "Growth becomes easier to manage when planning, review and publishing move through one shared rhythm.",
      creativeBrief: "Use a calm editorial layout with clear product details and restrained WAVE brand accents.",
      platformCopy: [
        { channel: "LinkedIn", account: "Webster Solutions", text: "A clearer plan gives every idea a better chance to move." },
        { channel: "Instagram", account: "Webster Solutions", text: "Plan clearly. Review together. Publish with confidence." },
      ],
      generatedAt: new Date().toISOString(),
      revision: 1,
    };
    item.publicationTargets = [
      { channel: "LinkedIn", status: "Ready for Review", accounts: ["Webster Solutions"], accountStatuses: [{ account: "Webster Solutions", status: "Ready for Review" }] },
      { channel: "Instagram", status: "Ready for Review", accounts: ["Webster Solutions"], accountStatuses: [{ account: "Webster Solutions", status: "Ready for Review" }] },
    ];
    localStorage.setItem(key, JSON.stringify(state));
  });
  await page.reload({ waitUntil: "networkidle" });
  if (await briefing.isVisible()) await page.getByRole("button", { name: "Dismiss", exact: true }).click();
  await page.getByRole("button", { name: "Content Studio", exact: true }).click();
  await page.locator(".studio-row").filter({ hasText: "A steadier way to run growth work" }).click();
  await page.getByRole("button", { name: "Review content", exact: true }).click();
  await page.locator(".content-review-modal").waitFor();
  await capture("wave-showcase-review.png");
} finally {
  await browser.close();
}
