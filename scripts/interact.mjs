// Click through every interactive feature and report pass/fail.
// node scripts/interact.mjs [baseUrl]
import { chromium } from "playwright";
const base = process.argv[2] ?? "http://127.0.0.1:4190/";
const results = [];
const check = (name, ok, extra = "") => results.push(`${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`);
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });

async function open(viewport, opts = {}) {
  const page = await browser.newPage({ viewport, ...opts });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) => !r.url().startsWith("mailto:") && errors.push("failed " + r.url()));
  await page.goto(base, { waitUntil: "load" });
  await page.waitForTimeout(1500);
  return { page, errors };
}
const topOf = (page, sel) => page.evaluate((s) => Math.round(document.querySelector(s).getBoundingClientRect().top), sel);

// ---------- desktop ----------
{
  const { page, errors } = await open({ width: 1440, height: 900 });
  const t0 = Date.now();
  check("hero 3D canvas present", (await page.locator(".hero__gl canvas").count()) === 1);
  check("hero headline visible", await page.locator(".hero__title").isVisible());

  for (const [label, id] of [["Services", "#services"], ["Process", "#process"], ["Contact", "#contact"], ["Work", "#work"]]) {
    await page.mouse.move(700, 450);
    await page.mouse.wheel(0, -120); // header hides on downward scroll; a small upward scroll reveals it
    await page.waitForTimeout(900);
    await page.click(`.hdr__nav >> text=${label}`);
    await page.waitForTimeout(1900);
    const top = await topOf(page, id);
    check(`nav ${label} scrolls to ${id}`, Math.abs(top) < 40, `top=${top}`);
  }

  // case studies: jump via index
  await page.evaluate(() => document.querySelector("#work").scrollIntoView());
  await page.waitForTimeout(2200);
  await page.click(".cs3__index li:nth-child(4) button");
  await page.waitForTimeout(1200);
  const active = await page.locator(".cs3__index button.is-active").innerText();
  check("case index jumps to project 4", active.includes("Fennix"), active.replace(/\s+/g, " "));
  check("case detail shows the result metric", /\d/.test(await page.locator(".cs3__metric").innerText()));
  check("case detail has the six story parts", (await page.locator(".cs3__fact dt").count()) === 5 && (await page.locator(".cs3__pill").innerText()).length > 0);

  // services accordion
  await page.evaluate(() => document.querySelector("#services").scrollIntoView());
  await page.waitForTimeout(800);
  await page.click("#service-explainer .sv__btn");
  await page.waitForTimeout(900);
  check("service row expands", (await page.getAttribute("#service-explainer .sv__btn", "aria-expanded")) === "true");
  check("only one service open", (await page.locator(".sv__row.is-open").count()) === 1);

  // kit
  await page.evaluate(() => document.querySelector(".kit").scrollIntoView());
  await page.waitForTimeout(2500);
  check("kit 3D canvas loaded", (await page.locator(".kit canvas").count()) === 1);
  await page.click(".kit__list li:nth-child(2) button");
  await page.waitForTimeout(500);
  check("kit list selects Live review", (await page.locator(".kit__detail h3").innerText()).includes("on set"));
  const spots = await page.locator(".kit-spot").count();
  check("kit hotspots rendered", spots === 4, `count=${spots}`);
  if (spots) {
    await page.locator(".kit-spot").nth(0).click({ force: true });
    await page.waitForTimeout(400);
    check("kit hotspot click selects Cinematography", (await page.locator(".kit__detail h3").innerText()).includes("cinema"));
  }

  // faq
  await page.evaluate(() => document.querySelector(".faq").scrollIntoView());
  await page.click(".faq__item:nth-child(3) button");
  await page.waitForTimeout(300);
  check("faq opens item 3", (await page.getAttribute(".faq__item:nth-child(3) button", "aria-expanded")) === "true");

  // form validation then submit
  await page.evaluate(() => document.querySelector("#contact").scrollIntoView());
  await page.click(".ct__submit");
  check("form shows 3 errors when empty", (await page.locator(".ct__err").count()) === 3);
  await page.fill("#f-name", "Test Person");
  await page.fill("#f-email", "test@example.com");
  await page.click(".ct__chips label:has-text('Explainer')");
  await page.evaluate(() => { window.__mail = null; const d = Object.getOwnPropertyDescriptor(Location.prototype, "href"); });
  const [req] = await Promise.all([
    page.waitForEvent("framenavigated", { timeout: 1500 }).catch(() => null),
    page.click(".ct__submit"),
  ]);
  await page.waitForTimeout(400);
  check("form submits (no errors, confirmation shown)", (await page.locator(".ct__err").count()) === 0 && (await page.locator(".ct__fine").innerText()).includes("should open"));

  // footer back to top
  await page.click(".ft__top-btn");
  await page.waitForTimeout(2200);
  check("footer back-to-top", (await page.evaluate(() => scrollY)) < 20);

  const docW = await page.evaluate(() => document.documentElement.scrollWidth);
  check("desktop no horizontal overflow", docW <= 1440, `docW=${docW}`);
  check("desktop console clean", errors.length === 0, errors.slice(0, 3).join(" | "));
  await page.close();
}

// ---------- phone ----------
{
  const { page, errors } = await open({ width: 390, height: 844 }, { isMobile: true, hasTouch: true });
  await page.tap(".hdr__burger");
  await page.waitForTimeout(900);
  check("mobile menu opens", (await page.getAttribute(".hdr__burger", "aria-expanded")) === "true" && (await page.locator(".menu.is-open").count()) === 1);
  await page.tap(".menu__nav a:has-text('Process')");
  await page.waitForTimeout(2000);
  check("mobile menu closes on link", (await page.locator(".menu.is-open").count()) === 0);
  const top = await topOf(page, "#process");
  check("mobile link scrolls to #process", Math.abs(top) < 40, `top=${top}`);
  await page.evaluate(() => window.scrollBy(0, -200)); // reveal the auto-hidden header
  await page.waitForTimeout(900);
  await page.tap(".hdr__burger");
  await page.waitForTimeout(600);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(600);
  check("mobile menu closes on Escape", (await page.locator(".menu.is-open").count()) === 0);
  const docW = await page.evaluate(() => document.documentElement.scrollWidth);
  check("mobile no horizontal overflow", docW <= 390, `docW=${docW}`);
  check("mobile console clean", errors.length === 0, errors.slice(0, 3).join(" | "));
  await page.close();
}

// ---------- fallback (no WebGL path) ----------
{
  const { page, errors } = await open({ width: 1280, height: 800 });
  await page.goto(base + "?lite", { waitUntil: "load" });
  await page.waitForTimeout(1200);
  check("lite: no canvases", (await page.locator("canvas").count()) === 0);
  check("lite: hero still visible", await page.locator(".hero__still").isVisible());
  check("lite console clean", errors.length === 0, errors.slice(0, 3).join(" | "));
  await page.close();
}

// ---------- reduced motion ----------
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(base, { waitUntil: "load" });
  await page.waitForTimeout(1200);
  check("reduced motion: no pinned case spacer", (await page.locator(".pin-spacer").count()) === 0);
  check("reduced motion: case coverflow visible", (await page.locator(".cs3__card.is-on").isVisible()) && (await page.locator(".cs3__card").count()) === 12);
  check("reduced motion console clean", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

await browser.close();
console.log(results.join("\n"));
