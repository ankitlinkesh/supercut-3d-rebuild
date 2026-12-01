// Scroll with the mouse wheel like a visitor and screenshot every few steps.
// node scripts/wheel.mjs <startSelector> <steps> <every> <tag> [width] [height]
import { chromium } from "playwright";
import { mkdirSync } from "fs";
const [sel = "#work", steps = "30", every = "3", tag = "wheel", w = "1440", h = "900"] = process.argv.slice(2);
mkdirSync("test-shots", { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: +w, height: +h } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:4190/", { waitUntil: "load" });
await page.waitForTimeout(1500);
await page.evaluate((s) => window.scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY), sel);
await page.waitForTimeout(1200);
await page.mouse.move(+w / 2, +h / 2);
for (let i = 1; i <= +steps; i++) {
  await page.mouse.wheel(0, 240);
  await page.waitForTimeout(140);
  if (i % +every === 0) {
    await page.waitForTimeout(900);
    await page.screenshot({ path: `test-shots/${tag}-${String(i).padStart(3, "0")}.jpg`, type: "jpeg", quality: 65 });
  }
}
console.log(errors.length ? errors.join("\n") : "no page errors");
await browser.close();
