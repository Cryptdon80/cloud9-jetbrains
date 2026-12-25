import { CHAMPIONS, ROLES, applyAction, availableChampions, bansFor, byName, coachBrief,
  completeGame, composition, createSampleSeries, createSeries, currentStep, draftEdge,
  getRatingOverrides, parseImported, picksFor, poolForecast, projectSeries, recommend,
  roleDepth, serializeSeries, banTargetBoard, fearlessAvailability, seriesRiskMap, setRatingOverrides, simulateAction, undoAction,
  allRolePoolDepth, opponentModel, comfortWeightingGuide, boardSummary, encodeShareToken, decodeShareToken } from "./core.js";

const $ = (id) => document.getElementById(id);
let state = createSampleSeries();
let ourSide = "Blue";
const SAVE_KEY = "fearless-ledger-v4";
var shareLoadNote = "";
try {
  const shareMatch = location.hash.match(/[#&]board=([A-Za-z0-9_-]+)/);
  if (shareMatch) {
    const shared = decodeShareToken(shareMatch[1]);
    if (shared.state) {
      state = shared.state; ourSide = shared.ourSide;
      setRatingOverrides(shared.ratingOverrides);
      var restoredWeights = shared.weights;
      shareLoadNote = "Board loaded from the share link. This exact series, side, weights and rating edits came with the link.";
    } else {
      shareLoadNote = "Share link not loaded. " + shared.error + " Showing the saved or sample board instead.";
    }
  }
} catch { shareLoadNote = "Share link could not be read. Showing the saved or sample board instead."; }
try {
  const saved = shareLoadNote.startsWith("Board loaded") ? null : localStorage.getItem(SAVE_KEY);
  if (saved) {
    const restored = parseImported(saved);
    if (restored.state) {
      state = restored.state; ourSide = restored.ourSide;
      setRatingOverrides(restored.ratingOverrides);
      var restoredWeights = restored.weights;
    }
  }
} catch { /* storage blocked, sample series stands */ }
let roleFilter = "All";
let error = "";
let weights = (typeof restoredWeights !== "undefined" && restoredWeights) || { comfort: 1, pool: 1, preservation: 1 };

const menuBtn = $("menuBtn"), menu = $("menu");
function setMenu(open) {
  menu.classList.toggle("open", open);
  menuBtn.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("click", (e) => {
  if (menu.classList.contains("open") && !e.target.closest(".topbar")) setMenu(false);
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

function act(name) {
  const r = applyAction(state, name);
  if (r.error) { error = r.error; } else { state = r.state; error = ""; }
  render();
}

function boardHtml(side) {
  const picks = picksFor(state, side);
  const bans = bansFor(state, side);
  const rows = [];
  for (let i = 0; i < 5; i++) {
    const p = picks[i];
    rows.push(p
      ? `<div class="slot"><span>${p.name}</span><span class="tag">${p.role}</span></div>`
      : `<div class="slot empty"><span>Pick ${i+1} open</span><span class="tag">waiting</span></div>`);
  }
  rows.push(`<div class="slot"><span>${bans.length ? bans.join(", ") : "No bans yet"}</span><span class="tag">Bans</span></div>`);
  return rows.join("");
}

function depthHtml(side) {
  return roleDepth(state, side).map(d => `
    <div class="depth-row"><span>${d.role}</span>
      <span class="bar ${d.status}"><i style="width:${Math.min(100, d.depth * 11)}%"></i></span>
      <span class="status ${d.status}">${d.depth} left, ${d.status}</span></div>
    <p class="pool-names">${d.pool.slice(0,6).join(", ") || "No primary options left"}${d.pool.length > 6 ? " and " + (d.pool.length-6) + " more" : ""}${d.flexPool.length ? ". Flex cover: " + d.flexPool.slice(0,3).join(", ") : ""}</p>`).join("");
}

function compHtml(side) {
  const c = composition(picksFor(state, side));
  const meter = (label, v) => `<div class="meter"><span>${label}</span><span class="bar"><i style="width:${v}%"></i></span><b>${v}</b></div>`;
  return meter("Engage", c.engage) + meter("Crowd control", c.cc) + meter("Frontline", c.frontline)
    + meter("Early", c.early) + meter("Late", c.late)
    + `<p class="muted">${c.count} picks. ${c.adShare}% physical, ${c.apShare}% magic. ${c.damageNote} ${c.scalingNote}</p>`;
}

function render() {
  const step = currentStep(state);
  const f = poolForecast(state);
  $("heroStats").innerHTML = [
    ["Game " + Math.min(state.game, state.bestOf) + " of " + state.bestOf, "in this sample series"],
    [f.lockedCount, "champions Fearless locked"],
    [f.availableCount, "champions still available"],
    ["Blue " + (state.score?.Blue ?? 0) + " : " + (state.score?.Red ?? 0) + " Red", "series score, first to " + Math.ceil(state.bestOf/2)]
  ].map(([b,s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");

  const floatRecs = recommend(state, ourSide, 3, weights);
  $("floatCards").innerHTML = floatRecs.length ? floatRecs.map((r,i)=>`
    <article class="float-card fc${i}">
      <div class="fc-head"><span>${i===0?"Top call now":"Also scored"}</span><b>${r.score}</b></div>
      <h3>${r.name}</h3><p>${r.type} · ${r.reasons[0]||""}</p>
      <div class="fc-bar"><i style="width:${Math.max(8,Math.min(100,r.score))}%"></i></div>
    </article>`).join("") : `<article class="float-card fc0"><h3>Draft complete</h3><p>Lock the game to score the next step.</p></article>`;
  const topCall = floatRecs[0];
  $("weightTop").textContent = topCall
    ? `Top ${topCall.type.toLowerCase()} now: ${topCall.name}, ${topCall.score} points.`
    : "Draft complete. Lock the game to score the next step.";
  $("stepLine").textContent = state.finished
    ? "Series complete" + (state.seriesWinner ? ". " + state.seriesWinner + " takes it " + state.score.Blue + " to " + state.score.Red : "") + ". Every pick is in the ledger below."
    : step ? `Game ${state.game}. Step ${step.step} of 20: ${step.side} ${step.type.toLowerCase()}${step.side === ourSide ? " (us)" : " (opponent)"}. Tap a champion to apply it.`
    : `Game ${state.game} draft complete. Lock the game to apply Fearless and start the next draft.`;
  $("errorLine").textContent = error;
  $("blueBoard").innerHTML = boardHtml("Blue");
  $("redBoard").innerHTML = boardHtml("Red");

  const q = $("search").value.trim().toLowerCase();
  const champs = availableChampions(state)
    .filter(c => roleFilter === "All" || c.role === roleFilter)
    .filter(c => !q || c.name.toLowerCase().includes(q))
    .sort((a,b) => b.comfortUs + b.tendency/20 - (a.comfortUs + a.tendency/20));
  $("champGrid").innerHTML = champs.length ? champs.map(c => `
    <button class="champ" type="button" data-name="${c.name}">
      <b>${c.name}</b><span>${c.role}${c.flex ? " / flex " + c.flex : ""} · ${c.damage}</span>
      <span class="meta">Our comfort ${c.comfortUs}/5 · Theirs ${c.comfortOpp}/5</span>
      <span>Sample tendency ${c.tendency}%</span>
    </button>`).join("")
    : `<p class="muted">No available champion matches. Locked and used champions are hidden.</p>`;

  const recs = recommend(state, ourSide, 5, weights);
  $("recNote").textContent = !step ? "Draft complete, nothing to score."
    : step.side === ourSide
      ? `Our ${step.type.toLowerCase()}. Scores include the cost to later games.`
      : `Opponent ${step.type.toLowerCase()}. This predicts what they take or remove, so the coach can plan the answer.`;
  $("recList").innerHTML = recs.map(r => {
    const sim = simulateAction(state, r.name, ourSide, weights);
    const whatIf = sim.error ? "" : `<p class="whatif"><b>What if:</b> ${sim.changes.length ? sim.changes.join(". ") + ". " : ""}${sim.note}${sim.nextTop ? " Next top answer: " + sim.nextTop.side + " " + sim.nextTop.type.toLowerCase() + " " + sim.nextTop.name + " (" + sim.nextTop.score + ")." : ""}</p>`;
    return `
    <div class="rec">
      <div class="rec-head"><b>${r.name}</b><span class="score">${r.score}</span></div>
      <ul>${r.reasons.map(x => `<li>${x}</li>`).join("")}</ul>
      ${whatIf}
      <button type="button" data-name="${r.name}">Apply ${r.type.toLowerCase()}</button>
    </div>`; }).join("");

  $("ourPools").innerHTML = depthHtml("Us");
  $("oppPools").innerHTML = depthHtml("Opp");
  const oppSide = ourSide === "Blue" ? "Red" : "Blue";
  $("ourComp").innerHTML = compHtml(ourSide);
  $("oppComp").innerHTML = compHtml(oppSide);
  $("lockedLine").textContent = state.locked.length ? state.locked.join(", ") : "Nothing locked yet. Finish game 1 and lock it.";
  $("historyLine").innerHTML = state.history.map(h =>
    `<p>Game ${h.game} picks: ${h.picks.map(p => p.side + " " + p.name).join(", ")}. Bans (back next game): ${h.bans.map(b => b.name).join(", ")}.</p>`).join("");
  const edge = draftEdge(state, ourSide);
  const edgePct = Math.max(2, Math.min(98, 50 + edge.edge / 2));
  $("draftEdge").innerHTML = `<div class="edge-bar" role="img" aria-label="Draft edge index ${edge.edge}"><i style="left:${edgePct}%"></i></div>
    <p class="muted"><b>${edge.edge > 0 ? "+" : ""}${edge.edge}</b> ${edge.label}. ${edge.reasons.join(". ")}. Index from composition and comfort ratings only. Not a win rate.</p>`;
  const proj = projectSeries(state, ourSide);
  $("projectionNote").textContent = proj.assumption;
  $("projectionVerdict").textContent = state.finished ? "Series finished. Projection closed."
    : proj.firstForcedUs || proj.firstForcedOpp
      ? [proj.firstForcedUs ? "We first hit a forced low comfort pick in game " + proj.firstForcedUs.game + " (" + proj.firstForcedUs.roles.join(", ") + ")." : "Our pools cover every game at comfort 3 or better.",
         proj.firstForcedOpp ? "They first hit one in game " + proj.firstForcedOpp.game + " (" + proj.firstForcedOpp.roles.join(", ") + "). Ban into that role." : "Their pools also cover every game."].join(" ")
      : "Both pools cover every remaining game at comfort 3 or better on sample ratings. Edit coach data to test a shallower real pool.";
  $("projectionBody").innerHTML = proj.games.map(g => `
    <div class="proj-game">
      <div class="proj-head"><b>Game ${g.game}</b><span>Average comfort us ${g.avgUs} · them ${g.avgOpp}</span></div>
      <div class="proj-cols">
        <p><b>Us</b><br>${g.us.map(p=>p.role + ": " + p.name + " (" + p.comfort + (p.flex ? ", flex" : "") + (p.forced ? ", forced" : "") + ")").join("<br>")}</p>
        <p><b>Them</b><br>${g.opp.map(p=>p.role + ": " + p.name + " (" + p.comfort + (p.flex ? ", flex" : "") + (p.forced ? ", forced" : "") + ")").join("<br>")}</p>
      </div>
      <div class="proj-bars"><span>Us</span><span class="bar"><i style="width:${g.avgUs*20}%"></i></span><span>Them</span><span class="bar proj-opp"><i style="width:${g.avgOpp*20}%"></i></span></div>
    </div>`).join("");
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(serializeSeries(state, ourSide, weights))); } catch { /* ignore */ }
  $("briefText").textContent = coachBrief(state, ourSide, weights);
  renderReview();
}

$("roleFilters").innerHTML = ["All", ...ROLES].map(r =>
  `<button type="button" data-role="${r}" class="${r === "All" ? "active" : ""}">${r}</button>`).join("");
$("roleFilters").addEventListener("click", (e) => {
  const b = e.target.closest("[data-role]"); if (!b) return;
  roleFilter = b.dataset.role;
  document.querySelectorAll("#roleFilters button").forEach(x => x.classList.toggle("active", x === b));
  render();
});
$("search").addEventListener("input", render);
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-name]");
  if (b) act(b.dataset.name);
});
$("ourSide").addEventListener("change", (e) => { ourSide = e.target.value; render(); });
$("bestOf").addEventListener("change", (e) => { state = createSeries(Number(e.target.value), $("firstPick").value); error = ""; render(); });
$("firstPick").addEventListener("change", (e) => { state = createSeries(Number($("bestOf").value), e.target.value); error = ""; render(); });
$("sampleBtn").addEventListener("click", () => { state = createSampleSeries(); $("bestOf").value = "5"; error = ""; render(); });
$("resetBtn").addEventListener("click", () => { state = createSeries(Number($("bestOf").value), $("firstPick").value); error = ""; render(); });
$("undoBtn").addEventListener("click", () => {
  const r = undoAction(state);
  if (r.error) error = r.error; else { state = r.state; error = ""; }
  render();
});
$("lockBtn").addEventListener("click", () => {
  const r = completeGame(state, $("winner").value || null);
  if (r.error) error = r.error; else { state = r.state; error = ""; }
  render();
});
$("copyBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(coachBrief(state, ourSide, weights)); $("copyNote").textContent = "Brief copied."; }
  catch { $("copyNote").textContent = "Copy blocked by the browser. Select the brief text manually."; }
});
$("exportBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(serializeSeries(state, ourSide, weights), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "fearless-ledger-series.json"; a.click();
  URL.revokeObjectURL(a.href);
});

const weightInputs = [
  ["comfort", $("comfortWeight"), $("comfortOut")],
  ["pool", $("poolWeight"), $("poolOut")],
  ["preservation", $("preservationWeight"), $("preservationOut")]
];
function syncWeights() {
  for (const [key, input, output] of weightInputs) {
    weights[key] = Number(input.value) / 100;
    output.value = input.value + "%";
    output.textContent = input.value + "%";
  }
  const field = $("heroField");
  field.style.setProperty("--comfort", weights.comfort);
  field.style.setProperty("--pool", weights.pool);
  field.style.setProperty("--save", weights.preservation);
  render();
}
for (const [, input] of weightInputs) { input.addEventListener("input", syncWeights); input.addEventListener("change", syncWeights); }
$("weightsReset").addEventListener("click", () => {
  for (const [, input] of weightInputs) input.value = "100";
  syncWeights();
});

render();


// Coach data editor, import and saved series controls.
$("ratingChamp").innerHTML = CHAMPIONS.map(c=>`<option>${c.name}</option>`).join("");
function syncRatingInputs() {
  const c = byName($("ratingChamp").value);
  if (!c) return;
  $("ratingUs").value = c.comfortUs; $("ratingOpp").value = c.comfortOpp;
  $("ratingTendency").value = c.tendency;
  const edited = Object.keys(getRatingOverrides()).length;
  $("ratingNote").textContent = edited
    ? edited + " champion rating" + (edited===1?"":"s") + " edited from the sample. Scores use your numbers now."
    : "Sample ratings in use. No champion edited yet.";
}
$("ratingChamp").addEventListener("change", syncRatingInputs);
$("ratingApply").addEventListener("click", () => {
  const overrides = getRatingOverrides();
  overrides[$("ratingChamp").value] = { comfortUs: Number($("ratingUs").value),
    comfortOpp: Number($("ratingOpp").value), tendency: Number($("ratingTendency").value) };
  setRatingOverrides(overrides); syncRatingInputs(); render();
});
$("ratingReset").addEventListener("click", () => { setRatingOverrides({}); syncRatingInputs(); render(); });
$("importFile").addEventListener("change", async (e) => {
  const file = e.target.files[0]; if (!file) return;
  const parsed = parseImported(await file.text());
  if (parsed.error) { $("saveNote").textContent = "Import failed. " + parsed.error; return; }
  state = parsed.state; ourSide = parsed.ourSide; weights = parsed.weights;
  setRatingOverrides(parsed.ratingOverrides);
  $("ourSide").value = ourSide; $("bestOf").value = String(state.bestOf);
  $("firstPick").value = state.firstPick || "Blue";
  for (const [key, input] of weightInputs) input.value = Math.round(weights[key]*100);
  syncRatingInputs(); syncWeights();
  $("saveNote").textContent = "Series imported and validated. It autosaves in this browser from here.";
});
$("clearSaved").addEventListener("click", () => {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* ignore */ }
  state = createSampleSeries(); setRatingOverrides({}); error = "";
  syncRatingInputs(); render();
  $("saveNote").textContent = "Saved series cleared. Game 2 sample loaded.";
});
// Reflect restored state in the controls on first load.
$("ourSide").value = ourSide;
$("bestOf").value = String(state.bestOf);
$("firstPick").value = state.firstPick || "Blue";
for (const [key, input] of weightInputs) input.value = Math.round(weights[key]*100);
syncRatingInputs();
syncWeights();

// Depth page. Re-renders when the series signature changes, so bans, locks
// and side swaps show up here without a second source of truth.
(function(){
  const board=$("banBoard"); if(!board) return;
  let mode="hard", sig="";
  function draw(){
    const rows=banTargetBoard(state,ourSide,6);
    board.innerHTML=rows.map(r=>`<div class="ban-row"><b>${r.rank}. ${r.name}</b><span>${r.role} · pain score ${r.score}</span><small>${r.reasons.join(". ")}.</small></div>`).join("");
    const av=fearlessAvailability(state,mode);
    $("modeNote").textContent=av.note;
    $("modeCounts").textContent=`Champions still open. Blue ${av.blueOpen}, Red ${av.redOpen}, from a sample pool of 60.`;
    $("modeHard").classList.toggle("active",mode==="hard");
    $("modeSoft").classList.toggle("active",mode==="soft");
    const risk=seriesRiskMap(state);
    $("riskMap").innerHTML=risk.rows.map(r=>`<div class="risk-row"><b>${r.side==="Us"?"Us":"Opponent"} ${r.role}</b>`+
      r.byGame.map(g=>`<span class="risk-cell ${g.status}">G${g.game} depth ${g.depth}</span>`).join("")+
      `<small>${r.firstCliff?"Cliff risk from game "+r.firstCliff:"No cliff in this stress test"}</small></div>`).join("");
    $("riskNote").textContent=risk.note;
  }
  $("modeHard").addEventListener("click",()=>{mode="hard";draw();});
  $("modeSoft").addEventListener("click",()=>{mode="soft";draw();});
  draw();
  setInterval(()=>{const s=JSON.stringify([state.locked,state.draft,state.game,ourSide]);
    if(s!==sig){sig=s;draw();}},700);
})();


// Review fixes render. All role depth, opponent model, comfort guide, share.
function shareUrl() {
  const token = encodeShareToken(state, ourSide, weights);
  return location.href.split("#")[0] + "#board=" + token;
}
function renderReview() {
  const depth = allRolePoolDepth(state);
  $("allRolesRule").textContent = depth.rule + " Games left: " + depth.gamesLeft +
    ". Every playable champion is listed, nothing is truncated. Flex cover is slack, because one champion fills one role in a game.";
  const thinnest = [...depth.roles].sort((a,b)=> Math.min(a.us.spare,a.opp.spare)-Math.min(b.us.spare,b.opp.spare))[0];
  $("allRolesVerdict").textContent = thinnest
    ? "Thinnest spare cover sits at " + thinnest.role + ": us " + thinnest.us.depth +
      " playable, them " + thinnest.opp.depth + ", with " + depth.gamesLeft + " games left."
    : "";
  const sideHtml = (label, d) => `<div class="role-side">
    <div class="role-side-head"><span>${label}</span><span class="status ${d.status}">${d.depth} playable, ${d.status}</span></div>
    <div class="chip-row">${d.champions.length ? d.champions.map(c =>
      `<span class="pool-chip ${c.kind}">${c.name} <b>${c.comfort}/5</b>${c.kind === "flex" ? " flex from " + c.primaryRole : ""}</span>`).join("")
      : `<span class="pool-chip">No playable option left</span>`}</div>
    <p class="role-meta">${d.primaryDepth} primary plus ${d.flexDepth} flex. Spare over games left: ${d.spare}. ${d.belowThreshold} available below the comfort 3 line.</p>
  </div>`;
  $("allRolesBody").innerHTML = depth.roles.map(r => `<article class="role-card">
    <div class="role-head"><h3>${r.role}</h3><span class="depth-edge">${r.depthEdge > 0 ? "Us +" + r.depthEdge : r.depthEdge < 0 ? "Them +" + Math.abs(r.depthEdge) : "Level"}</span></div>
    ${sideHtml("Our pool", r.us)}
    ${sideHtml("Opponent pool", r.opp)}
    <p class="role-meta">${r.verdict}${r.lockedInRole.length ? " Fearless locked here: " + r.lockedInRole.join(", ") + "." : " Nothing Fearless locked here yet."}</p>
  </article>`).join("");

  const model = opponentModel(state, ourSide, weights);
  $("oppBasis").textContent = model.basis + " Opponent side: " + model.oppSide + ".";
  $("oppNext").textContent = model.nextStep
    ? "Next step " + model.nextStep.step + " of 20 is a " + model.nextStep.side + " " +
      model.nextStep.type.toLowerCase() + " (" + model.nextStep.acting + " act). The lists below read that step from their side."
    : "Draft complete. The model below reads the next game from their remaining pools.";
  $("oppThreats").innerHTML = model.threatsByRole.map(t => `<article class="review-card">
    <h3>${t.role} threats</h3>
    <p class="role-meta">Their depth ${t.depth}, ${t.status}.</p>
    ${t.threats.length ? t.threats.map(x => `<div class="threat-row"><b>${x.name}${x.kind === "flex" ? " (flex)" : ""}</b>
      <span>Threat ${x.threat}</span><small>Comfort ${x.comfort}/5, sample tendency ${x.tendency}%</small></div>`).join("")
      : `<p class="muted">No playable threat left in this role.</p>`}
  </article>`).join("");
  const modelRows = (rows) => rows.map((x,i) => `<div class="model-row">
    <b>${i+1}. ${x.name}</b><span>${x.role} · score ${x.score}</span>
    <small>${x.reasons.join(". ")}.</small></div>`).join("");
  $("oppLikelyPicks").innerHTML = modelRows(model.likelyPicks);
  $("oppLikelyBans").innerHTML = modelRows(model.likelyBansAgainstUs) +
    `<p class="role-meta">Ranked on our comfort and pool pain. Tendency tracks opponent picks, so it is not reused here.</p>`;
  $("oppShape").innerHTML =
    (model.pressurePoints.length
      ? model.pressurePoints.map(x => `<div class="model-row"><b>${x.role}</b><span>${x.status}, depth ${x.depth}</span><small>${x.gamesLeft} games left. Ban into this pool.</small></div>`).join("")
      : `<p class="muted">No opponent role is thin or at cliff depth yet. Their pools cover the games left on current ratings.</p>`) +
    `<p class="role-meta">Remaining comfort 4 or better pool: ${model.poolShape.count} champions. Engage ${model.poolShape.engage}, crowd control ${model.poolShape.cc}, frontline ${model.poolShape.frontline}, early ${model.poolShape.early}, late ${model.poolShape.late}, ${model.poolShape.adShare}% physical. ${model.poolShape.note}</p>`;

  const guide = comfortWeightingGuide(state, ourSide, weights);
  $("comfortScale").innerHTML = guide.scale.map(x =>
    `<div class="scale-row"><b>${x.value}</b><span>${x.meaning}</span></div>`).join("");
  $("comfortFormulas").innerHTML = `<ul class="formula-list">${guide.formulas.map(f => `<li>${f}</li>`).join("")}</ul>
    <p class="role-meta">Sliders now: comfort ${Math.round(guide.weights.comfort*100)}%, pool pressure ${Math.round(guide.weights.pool*100)}%, save for later ${Math.round(guide.weights.preservation*100)}%.</p>`;
  const e = guide.workedExample;
  $("comfortExample").innerHTML = e
    ? `<div class="model-row"><b>Top ${e.type.toLowerCase()}: ${e.name} (${e.side})</b>
       <span>Comfort ${e.comfort}/5 times ${e.perPoint} = ${e.basePoints} points</span>
       <small>Comfort slider weights that term to ${e.weightedPoints} points. Total score ${e.totalScore} after every other term. ${e.reasons.join(". ")}.</small></div>
       <p class="role-meta">Move the comfort slider in the hero and watch this example and the scored options rescore together.</p>`
    : `<p class="muted">Draft complete. Lock the game and the next step gets a worked example.</p>`;
  $("comfortTable").innerHTML = `<table class="comfort-table"><thead><tr>
    <th>Comfort slider</th><th>Ban term, comfort 5</th><th>Pick term, comfort 5</th>
    <th>Ban term, comfort 3</th><th>Pick term, comfort 3</th></tr></thead><tbody>
    ${guide.sliderTable.map(r => `<tr><td>${r.slider}</td><td>${r.banComfort5}</td><td>${r.pickComfort5}</td><td>${r.banComfort3}</td><td>${r.pickComfort3}</td></tr>`).join("")}
    </tbody></table>`;

  $("shareLink").value = shareUrl();
  $("boardSummary").textContent = boardSummary(state, ourSide, weights);
  if (shareLoadNote && !$("shareNote").textContent) $("shareNote").textContent = shareLoadNote;
}
$("copyLinkBtn").addEventListener("click", async () => {
  const url = shareUrl();
  $("shareLink").value = url;
  try { history.replaceState(null, "", url); } catch { /* file preview */ }
  try { await navigator.clipboard.writeText(url); $("shareNote").textContent = "Share link copied. It opens this exact board."; }
  catch { $("shareLink").select(); $("shareNote").textContent = "Copy blocked by the browser. The link is selected, copy it manually."; }
});
$("copySummaryBtn").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(boardSummary(state, ourSide, weights)); $("shareNote").textContent = "Board summary copied as plain text."; }
  catch { $("shareNote").textContent = "Copy blocked by the browser. Select the summary text below manually."; }
});
$("exportSummaryBtn").addEventListener("click", () => {
  const blob = new Blob([boardSummary(state, ourSide, weights)], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "fearless-ledger-board-summary.txt"; a.click();
  URL.revokeObjectURL(a.href);
  $("shareNote").textContent = "Board summary exported as a text file.";
});
renderReview();
