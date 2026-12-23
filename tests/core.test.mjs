import assert from "node:assert/strict";
import { DRAFT_ORDER, applyAction, availableChampions, coachBrief, completeGame,
  composition, createSampleSeries, createSeries, currentStep, byName, picksFor,
  draftEdge, draftOrderFor, getRatingOverrides, normalizeWeights, parseImported,
  poolForecast, projectSeries, recommend, roleDepth, serializeSeries,
  setRatingOverrides, simulateAction, undoAction } from "../core.js";

let passed = 0;
const t = (name, fn) => { fn(); passed++; console.log("ok - " + name); };

t("draft order is the 20 step tournament sequence", () => {
  assert.equal(DRAFT_ORDER.length, 20);
  assert.deepEqual(DRAFT_ORDER.slice(0,6).map(s=>s.type+":"+s.side),
    ["Ban:Blue","Ban:Red","Ban:Blue","Ban:Red","Ban:Blue","Ban:Red"]);
  assert.equal(DRAFT_ORDER.filter(s=>s.type==="Pick").length, 10);
  assert.equal(DRAFT_ORDER[19].side, "Red"); // red gets last pick
});

t("duplicate and unknown picks are rejected with reasons", () => {
  const s0 = createSeries(5);
  assert.match(applyAction(s0, "NotAChamp").error, /Unknown/);
  const s1 = applyAction(s0, "Sejuani").state;
  assert.match(applyAction(s1, "Sejuani").error, /already used/);
});

t("undo removes the last action only", () => {
  let s = applyAction(createSeries(5), "Sejuani").state;
  s = applyAction(s, "Ahri").state;
  s = undoAction(s).state;
  assert.equal(s.draft.length, 1);
  assert.equal(currentStep(s).side, "Red");
});

t("a game cannot lock before all 10 picks", () => {
  const s = applyAction(createSeries(5), "Sejuani").state;
  assert.match(completeGame(s).error, /10 picks/);
});

t("Fearless locks picks for both teams, bans come back", () => {
  const s = createSampleSeries();
  assert.equal(s.game, 2);
  assert.equal(s.locked.length, 10);
  // Sejuani was banned in sample game 1, so she is available again.
  assert.ok(availableChampions(s).some(c=>c.name==="Sejuani"));
  // Ahri was picked in sample game 1, so she is locked.
  assert.match(applyAction(s, "Ahri").error, /Fearless locked/);
  assert.ok(!availableChampions(s).some(c=>c.name==="Ahri"));
});

t("recommendations never offer locked or used champions", () => {
  let s = createSampleSeries();
  s = applyAction(s, "Azir").state;
  const recs = recommend(s, "Blue", 8);
  assert.ok(recs.length > 0);
  for (const r of recs) {
    assert.ok(!s.locked.includes(r.name), r.name + " locked");
    assert.notEqual(r.name, "Azir");
    assert.ok(r.reasons.length >= 1);
  }
});

t("ban recommendations target opponent tendency and comfort", () => {
  const s = createSampleSeries(); // game 2, blue bans first
  const top = recommend(s, "Blue", 5);
  assert.equal(top[0].type, "Ban");
  assert.ok(top[0].reasons.join(" ").includes("comfort"));
});

t("role depth flags cliff risk against games left", () => {
  const s = createSampleSeries();
  const depth = roleDepth(s, "Us");
  assert.equal(depth.length, 5);
  for (const d of depth) {
    assert.equal(d.gamesLeft, 4);
    if (d.depth <= 4) assert.equal(d.status, "cliff");
  }
  const f = poolForecast(s);
  assert.equal(f.lockedCount, 10);
  assert.ok(f.availableCount > 40);
});

t("composition reads damage split and scaling", () => {
  const physical = composition(["Aatrox","Vi","Yone","Kai'Sa","Leona"].map(byName));
  assert.ok(physical.adShare >= 60);
  const empty = composition([]);
  assert.equal(empty.count, 0);
  const late = composition(["Jax","Kindred","Azir","Jinx","Lulu"].map(byName));
  assert.ok(late.late > late.early);
});

t("pick recommendation fills an open role", () => {
  let s = { ...createSeries(5), locked: ["Aatrox", "Ambessa", "Camille", "Fiora", "Poppy", "Sion", "Aurora"] };
  for (const n of ["Sejuani","Ahri","Rakan","Varus","Nautilus","Leona"]) s = applyAction(s,n).state;
  const recs = recommend(s, "Blue", 5);
  assert.equal(recs[0].type, "Pick");
  assert.ok(recs[0].reasons.join(" ").length > 0);
  assert.equal(picksFor(s,"Blue").length, 0);
});

t("coach brief is concrete and series aware", () => {
  const brief = coachBrief(createSampleSeries(), "Blue");
  assert.match(brief, /Game 2 of 5/);
  assert.match(brief, /10 champions Fearless locked/);
  assert.match(brief, /Top ban option/);
});

t("series finishes after the last game locks", () => {
  let s = createSeries(1);
  const seq = ["Sejuani","Rakan","Varus","Aatrox","Nautilus","Leona","Vi","Orianna","Kai'Sa","Camille",
               "Ambessa","Ahri","Azir","Ezreal","Renekton","Yone","Rumble","Sylas","Xayah","Ashe"];
  for (const n of seq) s = applyAction(s,n).state;
  s = completeGame(s).state;
  assert.equal(s.finished, true);
  assert.equal(currentStep(s), null);
});

t("coach weights change real ban scores and stay clamped", () => {
  const s = createSampleSeries();
  const base = recommend(s, "Blue", 5);
  const comfortHeavy = recommend(s, "Blue", 5, { comfort: 2, pool: 0, preservation: 1 });
  assert.notDeepEqual(comfortHeavy.map(r => [r.name, r.score]), base.map(r => [r.name, r.score]));
  assert.ok(comfortHeavy[0].reasons.join(" ").includes("Coach weights applied"));
  assert.deepEqual(normalizeWeights({ comfort: 99, pool: -4, preservation: "bad" }),
    { comfort: 2, pool: 0, preservation: 1 });
});

t("save for later weight changes preservation cost in pick scoring", () => {
  let s = { ...createSeries(5), locked: ["Aatrox", "Ambessa", "Camille", "Fiora", "Poppy", "Sion", "Aurora"] };
  for (const n of ["Sejuani","Ahri","Rakan","Varus","Nautilus","Leona"]) s = applyAction(s,n).state;
  const noSave = recommend(s, "Blue", 20, { comfort: 1, pool: 1, preservation: 0 });
  const saveHard = recommend(s, "Blue", 20, { comfort: 1, pool: 1, preservation: 2 });
  assert.notDeepEqual(saveHard.map(r => [r.name, r.score]), noSave.map(r => [r.name, r.score]));
});



const SEQ = ["Sejuani","Rakan","Varus","Aatrox","Nautilus","Leona","Vi","Orianna","Kai'Sa","Camille",
             "Ambessa","Ahri","Azir","Ezreal","Renekton","Yone","Rumble","Sylas","Xayah","Ashe"];
function playGame(state, names, winner) {
  let s = state;
  for (const n of names) { const r = applyAction(s, n); assert.ok(r.state, r.error); s = r.state; }
  const done = completeGame(s, winner); assert.ok(done.state, done.error); return done.state;
}

t("series clinches at three wins and records the score", () => {
  let s = createSeries(5);
  s = playGame(s, SEQ, "Blue");
  assert.deepEqual(s.score, { Blue: 1, Red: 0 });
  assert.equal(s.finished, false);
  // Two more Blue wins need fresh champions each game.
  const pool = availableChampions(s).map(c=>c.name);
  s = playGame(s, pool.slice(0,20), "Blue");
  const pool2 = availableChampions(s).map(c=>c.name);
  s = playGame(s, pool2.slice(0,20), "Blue");
  assert.equal(s.finished, true);
  assert.equal(s.seriesWinner, "Blue");
  assert.equal(s.game, 4); // games 4 and 5 are not forced after a 3-0
});

t("bad winner values are rejected", () => {
  let s = createSeries(5);
  for (const n of SEQ) s = applyAction(s,n).state;
  assert.match(completeGame(s, "Green").error, /Winner/);
});

t("first selection can give Red the first ban and pick order", () => {
  const order = draftOrderFor("Red");
  assert.equal(order[0].side, "Red");
  assert.equal(order[6].side, "Red"); // first pick
  assert.equal(order.filter(x=>x.type==="Pick").length, 10);
  const s = createSeries(5, "Red");
  assert.equal(currentStep(s).side, "Red");
  assert.equal(draftOrderFor("Blue")[0].side, "Blue");
});

t("flex champions count toward a second role pool, labelled", () => {
  const s = createSampleSeries();
  const jungle = roleDepth(s, "Us").find(d=>d.role==="Jungle");
  assert.ok(jungle.flexPool.length >= 1);
  assert.equal(jungle.depth, jungle.primaryDepth + jungle.flexDepth);
  assert.equal(byName("Aurora").flex, "Mid");
});

t("what if simulation reports consequences without applying them", () => {
  const s = createSampleSeries();
  const top = recommend(s, "Blue", 1)[0];
  const sim = simulateAction(s, top.name, "Blue");
  assert.equal(sim.type, "Ban");
  assert.match(sim.note, /returns next game/);
  assert.ok(sim.nextTop && sim.nextTop.name !== top.name);
  assert.equal(s.draft.length, 0); // untouched
  assert.match(simulateAction(s, "Ahri", "Blue").error, /Fearless locked/);
});

t("draft edge is a bounded index with reasons, never a win rate", () => {
  let s = createSeries(5);
  for (const n of SEQ) s = applyAction(s,n).state;
  const e = draftEdge(s, "Blue");
  assert.ok(e.edge >= -100 && e.edge <= 100);
  assert.ok(e.reasons.length >= 1);
  assert.equal(draftEdge(createSeries(5), "Blue").edge, 0);
});

t("projection burns comfort picks and never repeats a champion", () => {
  const s = createSampleSeries();
  const proj = projectSeries(s, "Blue");
  assert.deepEqual(proj.games.map(g=>g.game), [2,3,4,5]);
  const names = proj.games.flatMap(g=>[...g.us,...g.opp].map(p=>p.name));
  assert.equal(new Set(names).size, names.length);
  for (const n of names) assert.ok(!s.locked.includes(n), n + " was locked");
  assert.ok(proj.games[3].avgUs <= proj.games[0].avgUs);
  assert.match(proj.assumption, /not a prediction/);
});

t("coach rating overrides change scoring and reset cleanly", () => {
  const s = createSampleSeries();
  const before = recommend(s, "Blue", 5).map(r=>[r.name,r.score]);
  setRatingOverrides({ "Lee Sin": { comfortOpp: 0, tendency: 0 }, "NotAChamp": { comfortUs: 5 } });
  assert.equal(byName("Lee Sin").comfortOpp, 0);
  assert.deepEqual(Object.keys(getRatingOverrides()), ["Lee Sin"]);
  const after = recommend(s, "Blue", 5).map(r=>[r.name,r.score]);
  assert.notDeepEqual(after, before);
  setRatingOverrides({});
  assert.equal(byName("Lee Sin").comfortOpp, 5);
});

t("export and import round trip a series with weights and ratings", () => {
  let s = createSampleSeries();
  s = applyAction(s, "Lee Sin").state;
  setRatingOverrides({ "Lee Sin": { comfortUs: 2 } });
  const text = JSON.stringify(serializeSeries(s, "Red", { comfort: 1.5, pool: 1, preservation: 1 }));
  setRatingOverrides({});
  const back = parseImported(text);
  assert.ok(back.state, back.error);
  assert.equal(back.ourSide, "Red");
  assert.equal(back.weights.comfort, 1.5);
  assert.equal(back.state.draft[0].name, "Lee Sin");
  assert.equal(back.ratingOverrides["Lee Sin"].comfortUs, 2);
});

t("import rejects broken files with reasons", () => {
  assert.match(parseImported("not json").error, /not valid JSON/);
  assert.match(parseImported(JSON.stringify({ state: { bestOf: 7, locked: [], draft: [], game: 1 } })).error, /best of/);
  const bad = serializeSeries(createSampleSeries(), "Blue");
  bad.state.draft = [{ step: 1, type: "Pick", side: "Blue", name: "Lee Sin" }];
  assert.match(parseImported(JSON.stringify(bad)).error, /tournament order/);
  const dup = serializeSeries(createSampleSeries(), "Blue");
  dup.state.draft = [{ step: 1, type: "Ban", side: "Blue", name: "Ahri" }];
  assert.match(parseImported(JSON.stringify(dup)).error, /both locked/);
});

const core2 = await import("../core.js");
t("hard and soft Fearless availability differ honestly", () => {
  const s = createSampleSeries();
  const hard = core2.fearlessAvailability(s, "hard");
  const soft = core2.fearlessAvailability(s, "soft");
  assert.equal(hard.blueOpen, 50);
  assert.equal(soft.blueOpen, 55);
  assert.match(soft.note, /Not the pro tournament rule/);
  assert.equal(core2.lockedBySide(s).Blue.length, 5);
});
t("ban target board ranks legal bans with reasons", () => {
  const s = createSampleSeries();
  const board = core2.banTargetBoard(s, "Blue", 6);
  assert.equal(board.length, 6);
  assert.ok(board[0].score >= board[5].score);
  assert.ok(board.every(r => !s.locked.includes(r.name) && r.reasons.length >= 2));
});
t("series risk map and draft clock plan", () => {
  const risk = core2.seriesRiskMap(createSampleSeries());
  assert.equal(risk.rows.length, 10);
  assert.ok(risk.rows.every(r => r.byGame.length === risk.gamesLeft));
  const clock = core2.draftClockPlan(30);
  assert.equal(clock.length, 20);
  assert.ok(clock.every(c => c.decide + c.confirm + c.buffer === 30));
});
console.log(passed + " tests passed");
