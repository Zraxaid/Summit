import { expect, test } from "./fixtures";

const APPLY = "/apply";

test.describe("home page (Nov 23 owner brief)", () => {
  test("renders one h1 and six ordered numbered sections", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveText(/Recruiting\s*that moves\./);

    const sections = page.locator("main section[data-section]");
    await expect(sections).toHaveCount(6);
    expect(await sections.evaluateAll((els) => els.map((e) => e.getAttribute("data-section")))).toEqual([
      "01", "02", "03", "04", "05", "06",
    ]);
    expect(await sections.evaluateAll((els) => els.map((e) => e.id))).toEqual([
      "", "why-summit", "our-numbers", "how-it-works", "faq", "your-turn",
    ]);
  });

  test("Why Summit lists four benefits", async ({ page }) => {
    await page.goto("/");
    const items = page.locator("#why-summit .summit-benefits li");
    await expect(items).toHaveCount(4);
    await expect(items.nth(0)).toContainText("80%");
    await expect(items.nth(1)).toContainText("100%");
    await expect(items.nth(2)).toContainText(/in-house/i);
    await expect(items.nth(3)).toContainText("A-rated");
  });

  test("hero has a background loop, booking CTA and an intro player", async ({ page }) => {
    await page.goto("/");
    const hero = page.locator('section[data-section="01"]');
    await expect(hero.locator(".summit-hero-backdrop video")).toHaveAttribute("muted", "");
    await expect(hero.getByRole("link", { name: /Join the team/ })).toHaveAttribute("href", APPLY);
    await hero.getByRole("button", { name: /Watch the intro/ }).click();
    await expect(page.locator(".summit-intro-dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".summit-intro-dialog")).toBeHidden();
  });

  test("numbers are monthly submitted AP only, dated, and not framed as personal income", async ({ page }) => {
    await page.goto("/");
    const scene = page.locator("#our-numbers");
    await expect(scene.locator("table caption")).toHaveText(/submitted annual premium by month/i);
    await expect(scene.locator("table tbody tr")).toHaveCount(13);
    await expect(scene.locator("table tbody tr").first()).toContainText("October 2025");
    await expect(scene.locator("table tbody tr").last()).toContainText("October 2026");
    await expect(page.locator("body")).not.toContainText(/since Oct 2025|all.time|year to date|policies in|agents writing|agents at \$10K/i);
    await expect(page.locator("body")).not.toContainText(/Producing|agents he leads|Top producer/i);
    await expect(scene).toContainText("not personal income");
    await expect(scene).toContainText("completed months only");
    await expect(scene).toContainText("not typical or guaranteed");
    const text = await scene.innerText();
    expect(text).not.toMatch(/per year|annual income|you will (earn|make)/i);
  });

  test("how it works has six ordered steps", async ({ page }) => {
    await page.goto("/");
    const steps = page.locator("#how-it-works ol > li");
    await expect(steps).toHaveCount(6);
    await expect(steps.locator("h3")).toHaveText([
      "Apply", "Intro call", "Get licensed", "Contract", "Train", "Write",
    ]);
  });

  test("FAQ has six native details elements, first covering licensing", async ({ page }) => {
    await page.goto("/");
    const faqs = page.locator("#faq details");
    await expect(faqs).toHaveCount(6);
    expect(await page.locator("#faq details > summary").count()).toBe(6);
    await expect(faqs.first().locator("summary")).toContainText(/license/i);
    await faqs.first().locator("summary").click();
    await expect(faqs.first()).toHaveAttribute("open", "");
    await expect(faqs.first()).toContainText(/state-issued license/);
  });

  test("intro video has controls and never autoplays", async ({ page }) => {
    await page.goto("/");
    const video = page.locator("video");
    await expect(video).toHaveCount(1);
    await expect(video).toHaveAttribute("controls", "");
    expect(await video.evaluate((v: HTMLVideoElement) => v.autoplay)).toBe(false);
    expect(await video.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await expect(video).not.toHaveAttribute("autoplay", /.*/);
    await expect(video).toHaveAttribute("aria-label", /introduction/i);
  });

  test("calls to action lead to the on-site application", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#your-turn").getByRole("link", { name: /Apply now/ })).toHaveAttribute("href", APPLY);
    await expect(page.locator("#your-turn")).toContainText("we’ll reach out");
    await expect(page.locator('a[href*="calendar.app.google"]')).toHaveCount(0);
  });

  test("simplified footer has Instagram, LinkedIn and commission/licensing disclosure", async ({ page }) => {
    await page.goto("/");
    const footer = page.getByRole("contentinfo");
    await expect(footer.locator('a[href="https://www.instagram.com/summitimpactgroup/"]')).toHaveCount(1);
    await expect(footer.locator('a[href="https://www.linkedin.com/company/summit-impact-group/"]')).toHaveCount(1);
    await expect(page.locator('a[href*="tiktok.com"]')).toHaveCount(0);
    await expect(footer.getByRole("link", { name: /Privacy/i })).toBeVisible();
    await expect(footer.getByRole("link", { name: /Terms/i })).toBeVisible();
    const text = await footer.innerText();
    expect(text).toMatch(/commission/i);
    expect(text).toMatch(/licens/i);
  });

  test("copy has no em dashes or unsupported hype", async ({ page }) => {
    await page.goto("/");
    const text = await page.locator("body").innerText();
    expect(text).not.toContain("—");
    for (const phrase of [
      /guaranteed (income|earnings|success)/i,
      /get rich/i,
      /six[- ]figures? (guaranteed|fast)/i,
      /no experience needed/i,
      /unlimited (income|earning)/i,
      /highest commissions/i,
      /fastest growing/i,
      /#1\b/,
    ]) {
      expect(text).not.toMatch(phrase);
    }
  });

  test("makes no requests to external hosts", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (r) => {
      const host = new URL(r.url()).hostname;
      if (host !== "127.0.0.1" && host !== "localhost") external.push(r.url());
    });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    expect(external).toEqual([]);
  });
});
