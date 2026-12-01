import { expect, test } from "./fixtures";

const routes: Array<{ path: string; h1: RegExp }> = [
  { path: "/", h1: /Recruiting\s*that moves\./ },
  { path: "/new-to-insurance", h1: /New to insurance/ },
  { path: "/licensed-agents", h1: /Already licensed/ },
  { path: "/team-builders", h1: /build and lead a team/ },
  { path: "/about", h1: /About Summit Impact Group/ },
  { path: "/apply", h1: /Apply to\s*Summit\./ },
  { path: "/privacy-policy", h1: /Privacy Policy/ },
  { path: "/terms-of-use", h1: /Terms of Use/ },
  { path: "/jackson-richards", h1: /Apply with Jackson Richards/ },
  { path: "/louis-armitage", h1: /Apply with Louis Armitage/ },
];

for (const route of routes) {
  test(`${route.path} renders one h1, a descriptive title and no horizontal overflow at 375px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    const response = await page.goto(route.path);
    expect(response?.status()).toBe(200);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(route.h1);
    await expect(page).toHaveTitle(/Summit Impact Group/);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const text = await page.locator("body").innerText();
    expect(text).not.toContain("—"); // no em dashes in public copy
    if (route.path !== "/") {
      // Only the owner-approved homepage (Nov 23 brief) may carry figures.
      expect(text).not.toMatch(/\$\s?\d/); // no dollar figures
      expect(text).not.toMatch(/\d\s?%/); // no percentage claims
    }
  });
}

test("unknown recruiter slugs return 404", async ({ page }) => {
  const response = await page.goto("/not-a-real-recruiter");
  expect(response?.status()).toBe(404);
  const prototypeKey = await page.goto("/constructor");
  expect(prototypeKey?.status()).toBe(404);
});

test("legacy unsupported claims are gone from the home page", async ({ page }) => {
  await page.goto("/");
  const text = await page.locator("body").innerText();
  for (const phrase of [
    /highest commissions/i,
    /pre-qualified leads/i,
    /fastest growing/i,
    /1,172,409/,
    /DAYETHAN|KEVIN OLIVERO|ALEX RUIZ/i,
  ]) {
    expect(text).not.toMatch(phrase);
  }
  await expect(page.getByText(/Commission is not a salary/).first()).toBeVisible();
  await expect(page.getByText(/not personal income/).first()).toBeVisible();
  await expect(page.getByText(/not typical or guaranteed/).first()).toBeVisible();
});

test("desktop legacy navigation reaches each path page and marks the current page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/about");
  const nav = page.getByRole("navigation", { name: "Primary" });

  for (const [label, path] of [
    ["New to insurance", "/new-to-insurance"],
    ["Licensed agents", "/licensed-agents"],
    ["Team builders", "/team-builders"],
    ["About", "/about"],
  ] as const) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(path);
    await expect(nav.getByRole("link", { name: label, exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );
  }

  await page.getByRole("banner").getByRole("link", { name: "Apply", exact: true }).click();
  await expect(page).toHaveURL("/apply");
});

test("home page navigation anchors and header CTA work", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary" });
  for (const [label, hash] of [
    ["Why Summit", "why-summit"],
    ["Our numbers", "our-numbers"],
    ["How it works", "how-it-works"],
    ["Questions", "faq"],
  ] as const) {
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`#${hash}$`));
    await expect(page.locator(`#${hash}`)).toBeVisible();
  }
  await page.getByRole("banner").getByRole("link", { name: "Apply", exact: true }).click();
  await expect(page).toHaveURL("/apply");
});

test("other routes keep the legacy header CTA to /apply", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByRole("banner").getByRole("link", { name: "Your turn" })).toHaveCount(0);
  await page.getByRole("banner").getByRole("link", { name: "Apply", exact: true }).click();
  await expect(page).toHaveURL("/apply");
});

test("mobile menu is keyboard accessible and closes on Escape and navigation", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const toggle = page.getByRole("button", { name: "Open menu" });
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeHidden();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");

  await toggle.click();
  const close = page.getByRole("button", { name: "Close menu" });
  await expect(close).toHaveAttribute("aria-expanded", "true");
  const mobileNav = page.getByRole("navigation", { name: "Mobile" });
  await expect(mobileNav).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(mobileNav).toBeHidden();
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();

  await page.getByRole("button", { name: "Open menu" }).click();
  await mobileNav.getByRole("link", { name: "How it works", exact: true }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await expect(mobileNav).toBeHidden();
});

test("legacy mobile menu on other routes navigates to path pages", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/about");
  await page.getByRole("button", { name: "Open menu" }).click();
  const mobileNav = page.getByRole("navigation", { name: "Mobile" });
  await mobileNav.getByRole("link", { name: "Team builders" }).click();
  await expect(page).toHaveURL("/team-builders");
  await expect(mobileNav).toBeHidden();
});

test("tap targets in the header are at least 44px tall on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const banner = page.getByRole("banner");
  for (const locator of [
    banner.getByRole("link", { name: "Apply", exact: true }),
    banner.getByRole("button", { name: "Open menu" }),
  ]) {
    const box = await locator.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
});

test("content is fully visible with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.getByRole("heading", { name: /From first conversation\s*to your first policy\./ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Straight answers\.\s*No sales spin\./ })).toBeVisible();
});

test("FAQ items expand with the keyboard", async ({ page }) => {
  await page.goto("/#faq");
  const summary = page.locator("#faq summary").first();
  await summary.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/state-issued license and required carrier authorizations/)).toBeVisible();
});

test("skip link moves focus to main content", async ({ page }) => {
  await page.goto("/about");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#main-content$/);
});

test("public social links are limited to the verified Instagram, LinkedIn, Facebook and X profiles", async ({ page }) => {
  await page.goto("/about");
  const external = await page
    .locator('a[href^="http"]')
    .evaluateAll((links) => links.map((link) => (link as HTMLAnchorElement).href));
  const offsite = external.filter((href) => !href.startsWith("http://127.0.0.1"));
  expect(offsite).toEqual([
    "https://www.instagram.com/summitimpactgroup/",
    "https://www.linkedin.com/company/summit-impact-group/",
    "https://www.facebook.com/profile.php?id=61574307879839",
    "https://x.com/SummitImpactG",
  ]);
});

test("home page has only the verified social links, plus the video-derived fallback", async ({
  page,
}) => {
  await page.goto("/");
  const links = await page.locator('a[href^="http"]').evaluateAll((anchors) =>
    anchors.map((a) => ({
      href: (a as HTMLAnchorElement).href,
      inVideo: Boolean(a.closest("video")),
    })),
  );
  const offsite = links.filter((l) => !l.href.startsWith("http://127.0.0.1"));
  const intended = [...new Set(offsite.filter((l) => !l.inVideo).map((l) => l.href))].sort();
  expect(intended).toEqual([
    "https://www.facebook.com/profile.php?id=61574307879839",
    "https://www.instagram.com/summitimpactgroup/",
    "https://www.linkedin.com/company/summit-impact-group/",
    "https://x.com/SummitImpactG",
  ]);
  // Anything else must be the video's own fallback link.
  const videoSrc = await page.locator("video source").first().getAttribute("src");
  for (const l of offsite.filter((l) => l.inVideo)) expect(l.href).toBe(videoSrc);
});
