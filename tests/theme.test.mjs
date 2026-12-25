import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../theme.css", import.meta.url), "utf8");
const js = readFileSync(new URL("../theme.js", import.meta.url), "utf8");

let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log("ok - " + name); };

t("split nav preserved with theme switch in header", () => {
  assert.match(html, /data-nav="split"/);
  assert.match(html, /nav15\.css/);
  assert.match(html, /nav15\.js/);
  const header = html.slice(html.indexOf("<header"), html.indexOf("</header>"));
  assert.match(header, /id="themeBtn"/);
  assert.match(header, /icon-moon/);
  assert.match(header, /icon-sun/);
  assert.match(header, /aria-label="Switch to dark mode"/);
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
