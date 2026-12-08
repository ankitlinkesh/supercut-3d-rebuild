// Check the hero "five ways" links: each click should land in Services with that row open.
// Usage: node scripts/lens.mjs [url] [width]
import { chromium } from "playwright";

const [url = "http://127.0.0.1:4190/", w = "1440"] = process.argv.slice(2);
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: +w, height: +w < 800 ? 844 : 900 }, isMobile: +w < 800, hasTouch: +w < 800 });
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(2500);
await page.screenshot({ path: `test-shots/lens-${w}.png` });
let fails = 0;
for (let i = 0; i < 5; i++) {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(600);
  await page.locator(".hero__types a").nth(i).click();
  await page.waitForTimeout(2200);
  const open = await page.evaluate(() => [...document.querySelectorAll(".sv__row")].findIndex((r) => r.classList.contains("is-open")));
  const ok = open === i;
  if (!ok) fails++;
  console.log(ok ? "PASS" : "FAIL", `link ${i} -> open row ${open}`);
}
await browser.close();
process.exit(fails ? 1 : 0);
