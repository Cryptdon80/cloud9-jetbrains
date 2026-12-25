import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../theme.css", import.meta.url), "utf8");
const js = readFileSync(new URL("../theme.js", import.meta.url), "utf8");
const navCss = readFileSync(new URL("../navfix.css", import.meta.url), "utf8");

let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log("ok - " + name); };

t("single header nav with theme switch, no second links row", () => {
  assert.match(html, /data-nav="single"/);
  assert.ok(!html.includes("nav15"), "no nav15 second row");
  assert.ok(!html.includes("n15-links"), "no injected links row");
  assert.match(html, /navfix\.css/);
  assert.match(html, /navfix\.js/);
  const header = html.slice(html.indexOf("<header"), html.indexOf("</header>"));
  assert.match(header, /id="themeBtn"/);
  assert.match(header, /icon-moon/);
  assert.match(header, /icon-sun/);
  assert.match(header, /aria-label="Switch to dark mode"/);
  const brandAt = header.indexOf('class="brand"');
  const themeAt = header.indexOf('id="themeBtn"');
  const menuAt = header.indexOf('id="menuBtn"');
  assert.ok(brandAt > -1 && brandAt < themeAt && themeAt < menuAt,
    "header order must be logo, light switch, burger rightmost");
  assert.match(navCss, /\.theme-btn\{order:2;/);
  assert.match(navCss, /#menuBtn\{order:3;/);
});

t("theme persists with no flash script in head", () => {
  assert.match(html, /localStorage\.getItem\("fearless-theme"\)/);
  assert.match(js, /fearless-theme/);
  assert.match(js, /aria-pressed/);
  assert.match(js, /Switch to light mode/);
});

t("dark mode covers hero panels and controls", () => {
  for (const sel of [".hero", "h1", ".lede", ".float-card", ".panel", ".champ",
    ".recs", ".brief", ".depth-card", "footer", "select"]) {
    assert.ok(css.includes('html[data-theme="dark"] ' + sel) ||
      css.includes('html[data-theme="dark"] ' + sel + ","),
      "missing dark rule for " + sel);
  }
  assert.match(css, /icon-sun\{display:block\}/);
  assert.ok(!css.includes("—"), "no em dash");
});

console.log(passed + " theme tests passed");
