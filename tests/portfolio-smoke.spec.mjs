import { expect, test } from "@playwright/test";

const BASE_URL = process.env.PORTFOLIO_BASE_URL || "http://127.0.0.1:4173";

async function wireEvents(page) {
  const events = [];
  const errors = [];

  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.route("**/event", async (route) => {
    const postData = route.request().postData();
    if (postData) events.push(JSON.parse(postData));
    await route.fulfill({ status: 204, body: "" });
  });

  return { events, errors };
}

async function hasHorizontalScroll(page) {
  return page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
}

test("desktop portfolio renders the reworked page and tracks actions", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1100 });
  const { events, errors } = await wireEvents(page);
  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  await expect(
    page.getByRole("heading", { level: 1, name: "Backend & product engineer for B2B logistics" }),
  ).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 2, name: "Where I have worked" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Thesis and personal projects" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "What I work with" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2, name: "Contact" })).toBeVisible();

  const proof = page.getByRole("list", { name: "Proof points" });
  await expect(proof.getByRole("listitem")).toHaveCount(4);
  await expect(proof).toContainText("200+");
  await expect(proof).toContainText("production releases of the Fleet platform");
  await expect(proof).toContainText("100%");
  await expect(proof).toContainText("10,000+");

  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();

  const body = await page.locator("body").innerText();
  expect(body).not.toMatch(/\bG1\b/);
  expect(body).not.toMatch(/(?<!\d)0\d{9}(?!\d)/);
  expect(body).not.toContain("+84");
  await expect(page.getByText("This site records page visits and link clicks", { exact: false })).toBeVisible();

  const cv = page.getByRole("link", { name: "Download CV (PDF)" }).first();
  await expect(cv).toHaveAttribute("href", "/CV-NGUYEN_TAN_TAI.pdf");
  await expect(cv).toHaveAttribute("download", "");

  await expect.poll(() => events.some((event) => event.type === "page_view")).toBe(true);

  await page.getByRole("button", { name: /^Details/ }).first().click();
  await page.getByRole("button", { name: "Close project details" }).click();
  await expect
    .poll(() =>
      events.some((event) => event.type === "cta_click" && event.detail.id === "project_smap_details"),
    )
    .toBe(true);

  expect(await hasHorizontalScroll(page)).toBe(false);
  expect(errors).toEqual([]);
});

test("project details dialog opens and closes by keyboard and returns focus", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const { errors } = await wireEvents(page);
  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  const opener = page.getByRole("button", { name: /^Details for SMAP/ });
  await opener.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "SMAP" });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Close project details" })).toBeFocused();

  // Focus stays inside the modal while tabbing.
  for (let i = 0; i < 6; i += 1) await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement?.closest("dialog") !== null)).toBe(true);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();

  // The Close button works too.
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await page.getByRole("button", { name: "Close project details" }).click();
  await expect(dialog).toBeHidden();

  expect(errors).toEqual([]);
});

test("project filter exposes its state with aria-pressed", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await wireEvents(page);
  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  const all = page.getByRole("button", { name: "All", exact: true });
  const cloud = page.getByRole("button", { name: "Cloud and infrastructure" });
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(cloud).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Showing 6 of 6 projects")).toBeVisible();

  await cloud.click();
  await expect(cloud).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText("Showing 2 of 6 projects")).toBeVisible();
});

test("mobile portfolio at 390px has a visible nav and no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const { events, errors } = await wireEvents(page);
  await page.goto(BASE_URL, { waitUntil: "networkidle" });

  await expect(
    page.getByRole("heading", { level: 1, name: "Backend & product engineer for B2B logistics" }),
  ).toBeVisible();

  const nav = page.getByRole("navigation", { name: "Primary" });
  await expect(nav).toBeVisible();
  for (const name of ["Experience", "Projects", "Stack", "Contact"]) {
    const link = nav.getByRole("link", { name });
    await expect(link).toBeVisible();
    const box = await link.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  await expect(page.getByRole("heading", { level: 2, name: "Where I have worked" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "Ahamove" })).toBeVisible();
  await expect
    .poll(() => events.some((event) => event.type === "page_view" && event.viewport.width === 390))
    .toBe(true);

  expect(await hasHorizontalScroll(page)).toBe(false);

  await page.getByRole("button", { name: /^Details for SMAP/ }).click();
  await expect(page.getByRole("dialog", { name: "SMAP" })).toBeVisible();
  expect(await hasHorizontalScroll(page)).toBe(false);
  await page.keyboard.press("Escape");

  expect(errors).toEqual([]);
});
