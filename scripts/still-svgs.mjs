// Saves each machine as a plain SVG for visitors without JavaScript.
// Run after changing a figure: node scripts/still-svgs.mjs <path to playwright-core> [url]
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const lib = await import(pathToFileURL(process.argv[2]).href);
const browser = await lib.default.chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
await page.goto(process.argv[3] ?? "http://localhost:3000", { waitUntil: "networkidle" });
mkdirSync("public/machines", { recursive: true });

for (const [name, selector] of ["tripmate", "tubetutor", "verity", "interviewprepai", "educonnect", "eventora"].flatMap((n) => [[n, `#${n} .scene-frame svg`], [`mini-${n}`, `.orbit a[href="#${n}"] svg`]])) {
  await page.locator(selector).scrollIntoViewIfNeeded();
  await page.locator(`${selector} path`).first().waitFor();
  await page.waitForTimeout(800);
  const svg = await page.locator(selector).evaluate((node) => {
    // write the computed paint onto each shape, so the file needs no CSS
    const copy = node.cloneNode(true);
    const from = node.querySelectorAll("path,circle"), to = copy.querySelectorAll("path,circle");
    from.forEach((el, i) => {
      const s = getComputedStyle(el);
      to[i].removeAttribute("class");
      to[i].setAttribute("style", `fill:${s.fill};stroke:${s.stroke};stroke-width:${s.strokeWidth};vector-effect:non-scaling-stroke`);
    });
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    // the labels the page draws in HTML go into the file as text
    const frame = node.parentElement.parentElement;
    const box = node.getBoundingClientRect();
    for (const tag of frame.querySelectorAll(".tags a")) {
      const r = tag.getBoundingClientRect();
      const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
      text.setAttribute("x", String(Math.round(((r.left + r.width / 2 - box.left) / box.width) * 400)));
      text.setAttribute("y", String(Math.round(((r.top + r.height / 2 - box.top) / box.height) * 320)));
      text.setAttribute("style", `font:9px sans-serif;text-anchor:middle;dominant-baseline:middle;fill:${getComputedStyle(tag).color}`);
      text.textContent = tag.textContent;
      copy.appendChild(text);
    }
    return copy.outerHTML;
  });
  writeFileSync(`public/machines/${name}.svg`, svg);
  console.log(name, svg.length);
}
await browser.close();
