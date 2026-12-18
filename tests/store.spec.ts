import { expect, test, type Page } from "@playwright/test";

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 768;

async function videoTime(page: Page, selector: string) {
  return page.locator(selector).evaluate((v: HTMLVideoElement) => v.currentTime);
}

test.describe("home", () => {
  test("hero, navigation and no runtime errors", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("IDENTITY");
    await expect(page.getByRole("link", { name: /Explorar la colección/ })).toBeVisible();
    const hero = page.locator("section").first().locator("video");
    await expect(hero).toHaveAttribute("playsinline", "");
    expect(await hero.evaluate((v: HTMLVideoElement) => v.muted)).toBe(true);
    expect(errors).toEqual([]);
  });

  test("only the hero video is downloaded on first load", async ({ page }) => {
    const videos = new Set<string>();
    page.on("request", (r) => /\.(mp4|webm)(\?|$)/.test(r.url()) && videos.add(r.url().split("/").pop()!));
    await page.goto("/", { waitUntil: "networkidle" });
    expect([...videos].length).toBeGreaterThan(0);
    expect([...videos].every((v) => v.startsWith("studio-turn"))).toBe(true);
  });

  test("tee colour selector: filmed colours scrub the video, others recolour", async ({ page }) => {
    const sw = (c: string) => page.getByTestId(`${isMobile(page) ? "tee-m" : "tee"}-color-${c}`);
    await page.goto("/");
    await page.locator("#remeras").scrollIntoViewIfNeeded();
    const stage = page.locator("#remeras video").first();
    await expect.poll(() => stage.evaluate((v: HTMLVideoElement) => v.readyState), { timeout: 15_000 }).toBeGreaterThan(1);

    await sw("bordo").click();
    await expect(page.locator("#remeras")).toContainText("Bordó — Color real filmado");
    // bordó hold range is 1.5–2.08 s in the morph timeline
    await expect.poll(() => videoTime(page, "#remeras video >> nth=0"), { timeout: 8000 }).toBeGreaterThanOrEqual(1.45);
    const t = await videoTime(page, "#remeras video >> nth=0");
    expect(t).toBeLessThanOrEqual(2.15);
    // once the colour is reached the garment stays still
    await page.waitForTimeout(1200);
    const t1 = await videoTime(page, "#remeras video >> nth=0");
    await page.waitForTimeout(1500);
    expect(await videoTime(page, "#remeras video >> nth=0")).toBeCloseTo(t1, 3);

    await sw("marron").click();
    // travels backwards through the morph
    await expect.poll(() => videoTime(page, "#remeras video >> nth=0"), { timeout: 8000 }).toBeLessThanOrEqual(1.05);

    await sw("negro").click();
    await expect(page.locator("#remeras")).toContainText("Negro — Recolor en tiempo real");
    await expect(page.locator("#remeras canvas")).toBeAttached();
  });

  test("opening film scrubs forwards and backwards under the hero", async ({ page }) => {
    test.skip(isMobile(page), "covered on desktop; same component");
    await page.goto("/");
    const top = await page.evaluate(() => {
      const el = document.querySelector("[data-testid=scroll-cinematic]")!;
      const host = el.parentElement?.classList.contains("pin-spacer") ? el.parentElement : el;
      return host.getBoundingClientRect().top + window.scrollY;
    });
    const vh = await page.evaluate(() => window.innerHeight);
    expect(top).toBeLessThan(5); // it is the opening section
    await expect(page.getByTestId("chapter-0")).toHaveAttribute("data-active", "true");
    await page.evaluate((y) => window.scrollTo(0, y), top + vh * 0.6);
    await page.waitForTimeout(400);
    await page.evaluate((y) => window.scrollTo(0, y), top + vh * 2.5);
    await expect.poll(() => videoTime(page, "[data-testid=scroll-video]"), { timeout: 10_000 }).toBeGreaterThan(3);
    await expect(page.getByTestId("chapter-3")).toHaveAttribute("data-active", "true");
    await expect(page.getByTestId("chapter-0")).toHaveAttribute("data-active", "false");
    await page.evaluate((y) => window.scrollTo(0, y), top + vh * 0.1);
    await expect.poll(() => videoTime(page, "[data-testid=scroll-video]"), { timeout: 10_000 }).toBeLessThan(1.2);
    await expect(page.getByTestId("chapter-0")).toHaveAttribute("data-active", "true");
    await expect(page.getByTestId("scroll-preview-flag")).toHaveCount(0);
  });

  test("jacket campaign: film as backdrop, still model changes colour", async ({ page }) => {
    await page.goto("/");
    await page.locator("#camperas").scrollIntoViewIfNeeded();
    const still = page.getByTestId("jk-still");
    await expect(page.locator("#camperas video")).toHaveCount(1);
    await expect(still).toHaveAttribute("data-color", "negro");
    await page.getByTestId("jk-color-arena").click();
    await expect(still).toHaveAttribute("data-color", "arena");
    await expect(page.getByRole("img", { name: /arena, foto de campaña/ })).toBeVisible();
    await page.getByTestId("jk-color-oliva").click();
    await expect(page.getByRole("img", { name: /oliva, foto de campaña/ })).toBeVisible();
    await page.getByTestId("jk-color-negro").click();
    await expect(page.getByRole("img", { name: /negra, modelo quieto/ })).toBeVisible();
    await expect(page.getByRole("img", { name: /oliva, foto de campaña/ })).toHaveCount(0);
  });
});

test.describe("commerce", () => {
  test("add to cart, quantities, coupon, persistence and removal", async ({ page }) => {
    await page.goto("/product/essential-zip-polo");
    await page.getByTestId("pdp-add").click();
    await expect(page.getByText("Elegí un talle para continuar.")).toBeVisible();
    const size = page.locator("[data-testid^=pdp-size-]:not([aria-disabled=true])").first();
    await size.click();
    await page.getByTestId("pdp-add").click();
    const drawer = page.getByTestId("cart-drawer");
    await expect(drawer).toBeVisible();
    await expect(drawer.getByTestId("cart-line")).toHaveCount(1);
    await drawer.getByRole("button", { name: "Sumar uno" }).click();
    await expect(drawer.getByTestId("line-qty")).toHaveText("2");
    await expect(drawer.getByTestId("cart-total")).toContainText("64.700"); // 59.800 + 4.900 envío

    await drawer.getByTestId("coupon-input").fill("nope");
    await drawer.getByRole("button", { name: "Aplicar" }).click();
    await expect(drawer.getByText(/Cupón no válido/)).toBeVisible();
    await drawer.getByTestId("coupon-input").fill("varenn10");
    await drawer.getByRole("button", { name: "Aplicar" }).click();
    await expect(drawer.getByTestId("cart-total")).toContainText("58.720"); // 59.800 − 5.980 + 4.900

    await page.reload();
    await page.getByTestId("cart-button").click();
    await expect(page.getByTestId("cart-drawer").getByTestId("cart-line")).toHaveCount(1);
    await page.getByTestId("cart-drawer").getByRole("button", { name: /Eliminar/ }).click();
    await expect(page.getByTestId("cart-drawer")).toContainText("Tu carrito está vacío");
  });

  test("different sizes and colours are separate lines", async ({ page }) => {
    await page.goto("/product/essential-zip-polo");
    const pick = () => page.locator("[data-testid^=pdp-size-]:not([aria-disabled=true])").first().click();
    await pick();
    await page.getByTestId("pdp-add").click();
    await expect(page.getByTestId("cart-drawer")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("cart-drawer")).toHaveCount(0);
    await page.getByTestId("pdp-color-negro").click();
    await pick();
    await page.getByTestId("pdp-add").click();
    await expect(page.getByTestId("cart-drawer").getByTestId("cart-line")).toHaveCount(2);
  });

  test("checkout validates and confirms a demo order", async ({ page }) => {
    await page.goto("/product/relaxed-chino");
    await page.locator("[data-testid^=pdp-size-]:not([aria-disabled=true])").first().click();
    await page.getByTestId("pdp-quick").click();
    await expect(page).toHaveURL(/\/checkout/);
    await page.getByTestId("place-order").click();
    await expect(page.locator("#co-email-err")).toBeVisible();
    await page.fill("#co-email", "cliente@example.com");
    await page.fill("#co-name", "Ana Pérez");
    await page.fill("#co-phone", "11 5555 5555");
    await page.fill("#co-address", "Av. Siempre Viva 742");
    await page.fill("#co-city", "CABA");
    await page.fill("#co-province", "Buenos Aires");
    await page.fill("#co-zip", "C1414ABC");
    await page.getByTestId("place-order").click();
    await expect(page.getByTestId("order-confirmed")).toBeVisible();
    await expect(page.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", /wa\.me\/\d+\?text=/);
    await page.getByTestId("cart-button").click();
    await expect(page.getByTestId("cart-drawer")).toContainText("Tu carrito está vacío");
  });
});

test.describe("catalog", () => {
  test("filters by category, colour and sorts by price", async ({ page }) => {
    await page.goto("/shop");
    await expect(page.getByTestId("product-card")).toHaveCount(15);
    await page.getByTestId("cat-camperas").click();
    await expect(page).toHaveURL(/c=camperas/);
    await expect(page.getByTestId("product-card")).toHaveCount(4);
    await page.getByTestId("cat-all").click();
    await page.getByTestId("open-filters").click();
    await page.getByTestId("filter-color-oliva").click();
    await page.getByTestId("apply-filters").click();
    await expect(page).toHaveURL(/color=oliva/);
    // 7 products offer an olive variant in the demo catalog
    await expect(page.getByTestId("product-card")).toHaveCount(7);
    await page.goto("/shop?sort=price-asc");
    const prices = await page.getByTestId("product-card").evaluateAll((cards) =>
      cards.map((c) => Number(c.querySelector("p.shrink-0")?.textContent?.replace(/\D/g, ""))),
    );
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test("product page: variant updates media, size guide, quick buy from card", async ({ page }) => {
    await page.goto("/product/structure-hoodie?color=oliva");
    await expect(page.getByTestId("pdp-color-oliva")).toHaveAttribute("aria-checked", "true");
    await page.getByTestId("pdp-color-blanco").click();
    await expect(page.locator("svg[role=img] title").first()).toContainText("blanco");
    await page.getByRole("button", { name: "Guía de talles" }).click();
    await expect(page.getByTestId("size-guide")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("size-guide")).toHaveCount(0);

    await page.goto("/shop");
    await page.getByTestId("card-quick").first().click();
    await expect(page.getByTestId("quick-buy")).toBeVisible();
  });

  test("favourites persist and filter", async ({ page }) => {
    await page.goto("/shop");
    await page.getByTestId("card-fav").nth(2).click();
    await page.goto("/shop?fav=1");
    await expect(page.getByTestId("product-card")).toHaveCount(1);
  });
});

test.describe("accessibility", () => {
  test("reduced motion: no pinning, static story, colours still switch", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await expect(page.locator(".pin-spacer")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Explorar productos" })).toBeVisible();
    await page.locator("#remeras").scrollIntoViewIfNeeded();
    await page.getByTestId("tee-color-negro").click();
    await expect(page.locator("#remeras")).toContainText("Negro — Recolor");
    expect(errors).toEqual([]);
    await ctx.close();
  });

  test("dialogs close with Escape and return focus", async ({ page }) => {
    await page.goto("/shop");
    const trigger = page.getByTestId("open-filters");
    // keyboard path: Safari does not focus buttons on mouse click by design
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("filters")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("filters")).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
});

test.describe("mobile", () => {
  test("menu and sticky buy bar", async ({ page }) => {
    test.skip(!isMobile(page), "mobile only");
    await page.goto("/");
    await page.getByRole("button", { name: "Abrir menú" }).click();
    await expect(page.getByRole("navigation", { name: "Menú móvil" })).toBeVisible();
    await page.getByRole("navigation", { name: "Menú móvil" }).getByRole("link", { name: /Colección/ }).click();
    await expect(page).toHaveURL(/\/shop/);

    await page.goto("/product/urban-structure-jacket");
    await expect(page.getByTestId("pdp-add")).toBeVisible();
    // scroll past the purchase panel: the bar takes over once it leaves the viewport
    await page.getByRole("heading", { name: "También te puede gustar" }).scrollIntoViewIfNeeded();
    await expect(page.getByTestId("sticky-buy")).toBeVisible();
  });
});
