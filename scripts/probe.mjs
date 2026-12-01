// Ad-hoc DOM probe: node scripts/probe.mjs "<js expression run after scrolling>" [scrollJs]
import { chromium } from "playwright";
const [expr, scrollJs = "0"] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://127.0.0.1:4190/", { waitUntil: "load" });
await page.waitForTimeout(1500);
await page.evaluate(`window.scrollTo(0, ${scrollJs})`);
await page.waitForTimeout(1500);
console.log(JSON.stringify(await page.evaluate(expr), null, 1));
await browser.close();
