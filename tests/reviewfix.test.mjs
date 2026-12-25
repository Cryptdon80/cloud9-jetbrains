import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { ROLES, applyAction, createSampleSeries, recommend, setRatingOverrides,
  allRolePoolDepth, opponentModel, comfortWeightingGuide, boardSummary,
  encodeShareToken, decodeShareToken } from "../core.js";

let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log("ok - " + name); };
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const css = readFileSync(new URL("../reviewfix.css", import.meta.url), "utf8");
const app = readFileSync(new URL("../app.js", import.meta.url), "utf8");

t("all role pool depth lists every role, both sides, untruncated", () => {
  const s = createSampleSeries();
  const depth = allRolePoolDepth(s);
  assert.deepEqual(depth.roles.map(r => r.role), ROLES);
  assert.equal(depth.gamesLeft, 4);
  for (const r of depth.roles) {
    for (const side of [r.us, r.opp]) {
      assert.equal(side.champions.length, side.depth, r.role + " list matches depth");
      assert.equal(side.depth, side.primaryDepth + side.flexDepth);
      assert.equal(side.spare, side.depth - depth.gamesLeft);
      for (const c of side.champions) {
        assert.ok(c.comfort >= 3, c.name + " playable line");
        assert.ok(!s.locked.includes(c.name), c.name + " locked but listed");
        assert.ok(c.kind === "primary" || c.kind === "flex");
      }
    }
    assert.equal(r.depthEdge, r.us.depth - r.opp.depth);
    assert.ok(r.verdict.length > 0);
  }
  const jungle = depth.roles.find(r => r.role === "Jungle");
  assert.ok(jungle.us.champions.some(c => c.kind === "flex"), "flex cover labelled");
});

t("opponent model ranks threats, likely picks and bans from live ratings", () => {
  const s = createSampleSeries();
  const model = opponentModel(s, "Blue");
  assert.deepEqual(model.threatsByRole.map(x => x.role), ROLES);
  for (const row of model.threatsByRole) {
    assert.ok(row.threats.length >= 1 && row.threats.length <= 3);
    for (const x of row.threats) {
      assert.equal(x.threat, Math.round(x.comfort * 10 + x.tendency * 0.5));
      assert.ok(!s.locked.includes(x.name));
    }
  }
  assert.equal(model.likelyPicks.length, 5);
  assert.equal(model.likelyBansAgainstUs.length, 5);
  assert.ok(model.likelyPicks.every(x => x.reasons.length >= 2 && !s.locked.includes(x.name)));
  assert.ok(model.likelyBansAgainstUs.every(x => x.reasons.length >= 1 && !s.locked.includes(x.name)));
  assert.ok(model.poolShape.count > 0);
  assert.match(model.basis, /comfort times 10/);
  assert.equal(model.nextStep.acting, "us");
  // Coach edits rescore the model.
  setRatingOverrides({ "Sejuani": { comfortOpp: 0, tendency: 0 } });
  const edited = opponentModel(s, "Blue");
  assert.ok(!edited.threatsByRole.find(x => x.role === "Jungle").threats.some(x => x.name === "Sejuani"));
  setRatingOverrides({});
});

t("comfort weighting guide matches the scoring maths at every slider", () => {
  const s = createSampleSeries();
  const guide = comfortWeightingGuide(s, "Blue", { comfort: 1, pool: 1, preservation: 1 });
  assert.deepEqual(guide.scale.map(x => x.value), [0, 2, 3, 4, 5]);
  assert.deepEqual(guide.sliderTable.map(r => r.banComfort5), [0, 15, 30, 45, 60]);
  assert.deepEqual(guide.sliderTable.map(r => r.pickComfort5), [0, 18, 35, 53, 70]);
  const top = recommend(s, "Blue", 1)[0];
  assert.equal(guide.workedExample.name, top.name);
  assert.equal(guide.workedExample.totalScore, top.score);
  assert.equal(guide.workedExample.basePoints,
    guide.workedExample.comfort * guide.workedExample.perPoint);
  const doubled = comfortWeightingGuide(s, "Blue", { comfort: 2, pool: 1, preservation: 1 });
  assert.equal(doubled.workedExample.weightedPoints, doubled.workedExample.basePoints * 2);
  const zeroed = comfortWeightingGuide(s, "Blue", { comfort: 0, pool: 1, preservation: 1 });
  assert.equal(zeroed.workedExample.weightedPoints, 0);
});

t("share token round trips the board and rejects tampered links", () => {
  let s = createSampleSeries();
  s = applyAction(s, "Lee Sin").state;
  setRatingOverrides({ "Lee Sin": { comfortUs: 2 } });
  const token = encodeShareToken(s, "Red", { comfort: 1.5, pool: 0.5, preservation: 2 });
  assert.match(token, /^[A-Za-z0-9_-]+$/);
  setRatingOverrides({});
  const back = decodeShareToken(token);
  assert.ok(back.state, back.error);
  assert.equal(back.ourSide, "Red");
  assert.deepEqual(back.weights, { comfort: 1.5, pool: 0.5, preservation: 2 });
  assert.equal(back.state.draft[0].name, "Lee Sin");
  assert.equal(back.state.locked.length, 10);
  assert.equal(back.ratingOverrides["Lee Sin"].comfortUs, 2);
  assert.match(decodeShareToken("not a token!!").error, /characters/);
  assert.match(decodeShareToken("").error, /empty/);
  assert.ok(decodeShareToken(token.slice(0, 12)).error, "truncated link fails");
});

t("board summary exports every role, the model and the comfort maths", () => {
  let s = createSampleSeries();
  s = applyAction(s, "Lee Sin").state;
  const text = boardSummary(s, "Blue", { comfort: 1.5, pool: 1, preservation: 1 });
  for (const role of ROLES) assert.ok(text.includes(role + ": Us "), role + " line");
  assert.match(text, /Blue picks: none yet\. Bans: Lee Sin/);
  assert.match(text, /Opponent model/);
  assert.match(text, /Likely opponent picks:/);
  assert.match(text, /Likely bans against us:/);
  assert.match(text, /Comfort weighting\. Slider now 150%/);
  assert.match(text, /Worked example:/);
  assert.match(text, /not a win rate/);
  assert.ok(!text.includes("—"), "no em dash in summary");
});

t("page keeps single header, light switch before burger, proof gallery", () => {
  assert.equal((html.match(/class="brand"/g) || []).length, 1, "one header logo");
  const header = html.slice(html.indexOf("<header"), html.indexOf("</header>"));
  assert.ok(header.indexOf('class="brand"') < header.indexOf('id="themeBtn"'));
  assert.ok(header.indexOf('id="themeBtn"') < header.indexOf('id="menuBtn"'));
  assert.equal((html.match(/<img src="proof\/jetbrains-/g) || []).length, 5, "5 proof images");
  for (let i = 1; i <= 5; i++)
    assert.ok(existsSync(new URL("../proof/jetbrains-" + i + ".jpg", import.meta.url)));
  for (const id of ["allroles", "opponent", "comfort", "share", "copyLinkBtn",
    "copySummaryBtn", "exportSummaryBtn", "shareLink", "boardSummary"])
    assert.ok(html.includes('id="' + id + '"'), "missing " + id);
  assert.match(html, /reviewfix\.css/);
  assert.match(app, /decodeShareToken/);
  assert.match(app, /board=.*encodeShareToken|encodeShareToken\(state/);
  assert.match(css, /preserve-3d/);
  assert.match(css, /html\[data-theme="dark"\] \.review-card/);
  assert.ok(!html.includes("—") && !css.includes("—") && !app.includes("—"), "no em dash");
});

console.log(passed + " reviewfix tests passed");
