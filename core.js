// Fearless Ledger core logic. Pure functions, no DOM, tested in tests/core.test.mjs.
// Champion ratings are an original sample dataset for planning, not live patch data.
// comfortUs / comfortOpp are sample pool ratings a coach would replace with team data.
// tendency is a sample opponent pick rate (percent of sampled games) for demo scouting.

const RAW = [
  // name, role, damage, engage, cc, frontline, early, late, comfortUs, comfortOpp, tendency
  ["Aatrox","Top","AD",3,3,4,3,4,5,4,62],["Camille","Top","AD",4,3,2,3,5,3,5,58],
  ["Renekton","Top","AD",3,3,4,5,2,4,3,44],["K'Sante","Top","AD",3,4,5,3,4,4,4,51],
  ["Jax","Top","Mixed",3,2,3,2,5,4,2,38],["Gnar","Top","AD",4,4,3,3,3,3,4,41],
  ["Rumble","Top","AP",2,2,2,5,3,5,3,55],["Aurora","Top","AP",3,3,2,4,4,2,4,47],
  ["Ambessa","Top","AD",4,3,3,4,3,4,5,60],["Sion","Top","AD",4,4,5,3,4,2,3,29],
  ["Poppy","Top","AD",3,4,4,4,2,3,2,33],["Fiora","Top","AD",2,1,1,3,5,3,2,26],
  ["Sejuani","Jungle","AP",5,5,5,3,3,4,5,66],["Vi","Jungle","AD",5,4,3,4,3,5,4,59],
  ["Xin Zhao","Jungle","AD",4,3,3,5,2,3,4,45],["Jarvan IV","Jungle","AD",5,4,4,4,3,4,3,48],
  ["Lee Sin","Jungle","AD",3,3,2,5,2,3,5,57],["Maokai","Jungle","AP",5,5,5,3,4,3,4,52],
  ["Nocturne","Jungle","AD",4,3,2,4,3,4,2,36],["Skarner","Jungle","AD",5,4,5,3,4,3,3,40],
  ["Kindred","Jungle","AD",2,2,1,3,5,2,3,31],["Brand","Jungle","AP",2,3,1,4,4,3,2,34],
  ["Zyra","Jungle","AP",3,4,1,4,3,2,3,37],["Pantheon","Jungle","AD",4,3,3,5,2,4,3,43],
  ["Ahri","Mid","AP",3,4,1,4,4,5,4,64],["Orianna","Mid","AP",4,4,1,3,5,3,5,61],
  ["Azir","Mid","AP",3,3,1,2,5,4,5,56],["Sylas","Mid","AP",4,3,3,3,4,4,3,49],
  ["Akali","Mid","AP",3,2,1,3,4,3,4,46],["Taliyah","Mid","AP",3,4,1,4,4,4,3,42],
  ["Corki","Mid","Mixed",2,2,1,3,5,3,4,39],["Yone","Mid","AD",4,3,2,2,5,5,3,53],
  ["Hwei","Mid","AP",2,3,1,4,4,3,2,32],["Ryze","Mid","AP",3,3,2,2,5,3,3,35],
  ["Syndra","Mid","AP",2,4,1,4,4,2,4,44],["Galio","Mid","AP",5,5,4,3,3,4,2,30],
  ["Ashe","ADC","AD",4,3,1,5,3,4,3,50],["Varus","ADC","Mixed",4,3,1,5,3,3,5,58],
  ["Kai'Sa","ADC","Mixed",2,2,1,3,5,5,4,63],["Ezreal","ADC","Mixed",1,1,1,3,4,4,5,60],
  ["Lucian","ADC","AD",1,1,1,5,2,4,3,41],["Jinx","ADC","AD",2,2,1,2,5,3,4,47],
  ["Xayah","ADC","AD",3,3,1,3,4,4,2,38],["Caitlyn","ADC","AD",2,2,1,5,3,3,3,36],
  ["Miss Fortune","ADC","AD",3,2,1,5,2,4,2,33],["Zeri","ADC","AD",1,1,1,2,5,3,4,40],
  ["Kalista","ADC","AD",3,2,1,5,2,3,4,45],["Aphelios","ADC","AD",3,2,1,2,5,2,3,34],
  ["Rakan","Support","AP",5,4,2,3,4,5,4,65],["Nautilus","Support","AP",5,5,5,4,2,4,5,62],
  ["Leona","Support","AP",5,5,5,5,2,3,4,54],["Renata Glasc","Support","AP",4,4,2,3,4,3,3,39],
  ["Lulu","Support","AP",2,4,1,3,4,4,3,43],["Karma","Support","AP",2,3,2,5,3,4,2,37],
  ["Braum","Support","AP",3,4,5,3,3,3,2,31],["Milio","Support","AP",1,3,1,3,4,3,3,35],
  ["Alistar","Support","AP",5,4,5,4,2,3,3,42],["Rell","Support","AP",5,5,5,4,3,4,2,48],
  ["Neeko","Support","AP",4,4,1,4,3,3,4,46],["Bard","Support","AP",3,4,1,3,4,2,2,28]
];

// Flex roles: champions a coach can realistically swing to a second role.
// Flex buys slack when a primary pool runs dry, so depth counts it, labelled.
const FLEX = { "Aurora":"Mid", "Poppy":"Jungle", "Pantheon":"Support", "Galio":"Support",
  "Sylas":"Jungle", "Taliyah":"Jungle", "Corki":"ADC", "Yone":"Top", "Varus":"Mid",
  "Ashe":"Support", "Neeko":"Mid", "Karma":"Mid", "Brand":"Support", "Zyra":"Support",
  "Ambessa":"Jungle", "Gnar":"Mid", "Maokai":"Support", "Rell":"Jungle" };
export const CHAMPIONS = RAW.map(([name,role,damage,engage,cc,frontline,early,late,comfortUs,comfortOpp,tendency]) =>
  ({ name, role, flex: FLEX[name] || null, damage, engage, cc, frontline, early, late, comfortUs, comfortOpp, tendency }));
export const ROLES = ["Top","Jungle","Mid","ADC","Support"];

// Coach rating overrides replace sample comfort and tendency with real team
// data. Base sample data is never mutated. Reset restores the sample.
let ratingOverrides = {};
export function setRatingOverrides(overrides = {}) {
  const clean = {};
  for (const [name, o] of Object.entries(overrides || {})) {
    if (!CHAMPIONS.some(c => c.name === name) || !o || typeof o !== "object") continue;
    const entry = {};
    for (const k of ["comfortUs","comfortOpp"]) {
      if (o[k] !== undefined && Number.isFinite(Number(o[k])))
        entry[k] = Math.min(5, Math.max(0, Math.round(Number(o[k]))));
    }
    if (o.tendency !== undefined && Number.isFinite(Number(o.tendency)))
      entry.tendency = Math.min(100, Math.max(0, Math.round(Number(o.tendency))));
    if (Object.keys(entry).length) clean[name] = entry;
  }
  ratingOverrides = clean;
  return { ...clean };
}
export function getRatingOverrides() { return JSON.parse(JSON.stringify(ratingOverrides)); }
const rated = (c) => ratingOverrides[c.name] ? { ...c, ...ratingOverrides[c.name] } : c;
export const byName = (name) => { const c = CHAMPIONS.find(x => x.name === name); return c ? rated(c) : null; };

// Standard tournament draft order. First Selection can swap side and pick order in
// current pro play, so the planner labels teams Blue and Red and lets the coach set
// which side is theirs. Order itself stays the fixed 20 step sequence.
export const DRAFT_ORDER = [
  ["Ban","Blue"],["Ban","Red"],["Ban","Blue"],["Ban","Red"],["Ban","Blue"],["Ban","Red"],
  ["Pick","Blue"],["Pick","Red"],["Pick","Red"],["Pick","Blue"],["Pick","Blue"],["Pick","Red"],
  ["Ban","Red"],["Ban","Blue"],["Ban","Red"],["Ban","Blue"],
  ["Pick","Red"],["Pick","Blue"],["Pick","Blue"],["Pick","Red"]
].map(([type,side],i)=>({ step:i+1, type, side }));

// First Selection lets a team take pick order instead of side, so the order
// can start with Red. Swapping the labels keeps the same 20 step shape.
export function draftOrderFor(firstPick = "Blue") {
  if (firstPick !== "Red") return DRAFT_ORDER;
  return DRAFT_ORDER.map(s => ({ ...s, side: s.side === "Blue" ? "Red" : "Blue" }));
}
export function createSeries(bestOf = 5, firstPick = "Blue") {
  return { bestOf, firstPick: firstPick === "Red" ? "Red" : "Blue", game: 1,
    locked: [], history: [], draft: [], finished: false,
    score: { Blue: 0, Red: 0 }, seriesWinner: null };
}

export function currentStep(state) {
  if (state.finished || state.draft.length >= DRAFT_ORDER.length) return null;
  return draftOrderFor(state.firstPick)[state.draft.length];
}

export function unavailableNames(state) {
  return new Set([...state.locked, ...state.draft.map(d => d.name)]);
}

export function availableChampions(state) {
  const gone = unavailableNames(state);
  return CHAMPIONS.filter(c => !gone.has(c.name)).map(rated);
}

export function applyAction(state, name) {
  const champ = byName(name);
  if (!champ) return { error: "Unknown champion: " + name };
  const step = currentStep(state);
  if (!step) return { error: "This draft is complete. Lock the game to move on." };
  if (state.locked.includes(name)) return { error: name + " is Fearless locked from an earlier game." };
  if (state.draft.some(d => d.name === name)) return { error: name + " is already used in this draft." };
  return { state: { ...state, draft: [...state.draft, { ...step, name }] } };
}

export function undoAction(state) {
  if (!state.draft.length) return { error: "Nothing to undo in this draft." };
  return { state: { ...state, draft: state.draft.slice(0,-1) } };
}

export function picksFor(state, side) {
  return state.draft.filter(d => d.type === "Pick" && d.side === side).map(d => byName(d.name));
}
export function bansFor(state, side) {
  return state.draft.filter(d => d.type === "Ban" && d.side === side).map(d => d.name);
}

// Fearless rule: picks from a finished game lock for both teams for the rest of the
// series. Bans do not carry over.
export function completeGame(state, winner = null) {
  if (winner !== null && winner !== "Blue" && winner !== "Red")
    return { error: "Winner must be Blue, Red, or not recorded." };
  const picks = state.draft.filter(d => d.type === "Pick");
  if (picks.length !== 10) return { error: "Finish all 10 picks before locking the game. " + picks.length + " of 10 done." };
  const locked = [...state.locked, ...picks.map(p => p.name)];
  const history = [...state.history, { game: state.game, winner,
    picks: picks.map(p=>({side:p.side,name:p.name})),
    bans: state.draft.filter(d=>d.type==="Ban").map(b=>({side:b.side,name:b.name})) }];
  const score = { ...(state.score || { Blue: 0, Red: 0 }) };
  if (winner) score[winner] += 1;
  const clinch = Math.ceil(state.bestOf / 2);
  const seriesWinner = score.Blue >= clinch ? "Blue" : score.Red >= clinch ? "Red" : null;
  const game = state.game + 1;
  // A best of 5 ends at 3 wins. It does not force games 4 and 5.
  return { state: { ...state, locked, history, draft: [], game, score, seriesWinner,
    finished: Boolean(seriesWinner) || game > state.bestOf } };
}

export function gamesRemaining(state) {
  if (state.finished) return 0;
  return Math.max(0, state.bestOf - state.game + 1);
}

// Depth = champions a side can still realistically play (comfort 3+) per role.
// A role is at cliff risk when depth is no more than the games still to play,
// because Fearless removes one more option from that role every game.
export function roleDepth(state, side) {
  const key = side === "Us" ? "comfortUs" : "comfortOpp";
  const avail = availableChampions(state);
  const left = gamesRemaining(state);
  return ROLES.map(role => {
    const pool = avail.filter(c => c.role === role && c[key] >= 3)
      .sort((a,b)=>b[key]-a[key] || b.tendency-a.tendency);
    const flexPool = avail.filter(c => c.flex === role && c.role !== role && c[key] >= 3)
      .sort((a,b)=>b[key]-a[key]);
    const depth = pool.length + flexPool.length;
    return { role, depth, primaryDepth: pool.length, flexDepth: flexPool.length, gamesLeft: left,
      status: depth <= left ? "cliff" : depth <= left + 2 ? "thin" : "healthy",
      pool: pool.map(c=>c.name), flexPool: flexPool.map(c=>c.name) };
  });
}

export function composition(picks) {
  if (!picks.length) return { count:0, engage:0, cc:0, frontline:0, early:0, late:0,
    adShare:0, apShare:0, damageNote:"No picks yet.", scalingNote:"No picks yet." };
  const avg = (k)=> Math.round(picks.reduce((s,c)=>s+c[k],0)/picks.length*20);
  let ad=0, ap=0;
  for (const c of picks) { if (c.damage==="AD") ad+=1; else if (c.damage==="AP") ap+=1; else { ad+=0.5; ap+=0.5; } }
  const adShare = Math.round(ad/picks.length*100);
  const early = avg("early"), late = avg("late");
  return { count:picks.length, engage:avg("engage"), cc:avg("cc"), frontline:avg("frontline"),
    early, late, adShare, apShare:100-adShare,
    damageNote: adShare>=80 ? "Heavily physical. Armour stacking punishes this."
      : adShare<=20 ? "Heavily magic. Magic resist stacking punishes this."
      : "Damage split is hard to itemise against.",
    scalingNote: late-early>=12 ? "Scales up. Play for late teamfights."
      : early-late>=12 ? "Early spike. Convert before the other comp comes online."
      : "Even curve. No forced timer." };
}

export const DEFAULT_WEIGHTS = { comfort: 1, pool: 1, preservation: 1 };

export function normalizeWeights(weights = {}) {
  const clamp = (value) => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(2, Math.max(0, n)) : 1;
  };
  return {
    comfort: clamp(weights.comfort ?? DEFAULT_WEIGHTS.comfort),
    pool: clamp(weights.pool ?? DEFAULT_WEIGHTS.pool),
    preservation: clamp(weights.preservation ?? DEFAULT_WEIGHTS.preservation)
  };
}

// Transparent recommendation scoring. Every point has a written reason so a coach
// can argue with it. The series aware term is the point of the tool: picking a
// champion now also deletes it from every later game, so scarce role options carry
// a preservation cost in early games. Coach weights multiply comfort, pool
// pressure and preservation terms. They never change legality or locked picks.
export function recommend(state, ourSide = "Blue", limit = 5, weights = DEFAULT_WEIGHTS) {
  const w = normalizeWeights(weights);
  const step = currentStep(state);
  if (!step) return [];
  const avail = availableChampions(state);
  const ourPicks = picksFor(state, ourSide);
  const filledRoles = new Set(ourPicks.map(c=>c.role));
  const depthUs = Object.fromEntries(roleDepth(state,"Us").map(d=>[d.role,d]));
  const depthOpp = Object.fromEntries(roleDepth(state,"Opp").map(d=>[d.role,d]));
  const comp = composition(ourPicks);
  const left = gamesRemaining(state);
  const weAct = step.side === ourSide;

  const scored = avail.map(c => {
    let score = 0; const reasons = [];
    if (step.type === "Ban") {
      // Ban value is judged from the acting side. When the opponent bans, we show
      // what they are most likely to take away from us, labelled in the UI.
      const targetComfort = weAct ? c.comfortOpp : c.comfortUs;
      const targetDepth = weAct ? depthOpp[c.role] : depthUs[c.role];
      score += targetComfort * 6 * w.comfort; reasons.push("Target comfort " + targetComfort + "/5");
      if (weAct) { score += c.tendency * 0.35; reasons.push("Picked in " + c.tendency + "% of sampled opponent games"); }
      if (targetDepth.status === "cliff") { score += 14 * w.pool; reasons.push(c.role + " pool is at cliff depth (" + targetDepth.depth + " left, " + left + " games to play)"); }
      else if (targetDepth.status === "thin") { score += 7 * w.pool; reasons.push(c.role + " pool is thin (" + targetDepth.depth + " left)"); }
      if (c.comfortUs >= 4 && weAct) { score -= 6 * w.comfort; reasons.push("Costs us a comfort pick too"); }
    } else {
      const comfort = weAct ? c.comfortUs : c.comfortOpp;
      score += comfort * 7 * w.comfort; reasons.push("Comfort " + comfort + "/5");
      const actingPicks = weAct ? ourPicks : picksFor(state, ourSide === "Blue" ? "Red" : "Blue");
      if (!actingPicks.some(p=>p.role===c.role)) { score += 16; reasons.push("Fills open " + c.role); }
      else if (c.flex && !actingPicks.some(p=>p.role===c.flex)) {
        score += 8; reasons.push("Flexes to open " + c.flex + " while " + c.role + " is filled");
      }
      else { score -= 22; reasons.push(c.role + " already filled"); }
      if (weAct) {
        if (comp.engage < 45 && c.engage >= 4) { score += 9; reasons.push("Adds engage the comp lacks"); }
        if (comp.frontline < 40 && c.frontline >= 4) { score += 8; reasons.push("Adds frontline"); }
        if (comp.adShare >= 75 && c.damage !== "AD") { score += 8; reasons.push("Fixes physical heavy damage split"); }
        if (comp.adShare <= 25 && ourPicks.length && c.damage !== "AP") { score += 8; reasons.push("Fixes magic heavy damage split"); }
        if (c.comfortOpp >= 4) { score += 5; reasons.push("Denies an opponent comfort pick"); }
        // Preservation cost: burning a scarce role option in game 1 of 5 can
        // strand the team in game 5. Cost fades as the series runs out.
        const d = depthUs[c.role];
        if (left > 1 && d.depth <= left + 1 && c.comfortUs >= 4) {
          const cost = Math.round((left - 1) * 3 * w.preservation);
          score -= cost; reasons.push("Preservation cost " + cost + ": only " + d.depth + " playable " + c.role + " options for " + left + " games");
        }
      } else if (c.tendency >= 55) {
        score += 8; reasons.push("Opponent tendency pick (" + c.tendency + "% of sampled games)");
      }
    }
    if (w.comfort !== 1 || w.pool !== 1 || w.preservation !== 1) {
      reasons.push("Coach weights applied: comfort " + Math.round(w.comfort * 100) + "%, pool pressure " + Math.round(w.pool * 100) + "%, save for later " + Math.round(w.preservation * 100) + "%");
    }
    return { name:c.name, role:c.role, score:Math.round(score), reasons, type:step.type, side:step.side, weAct, weights:w };
  });
  return scored.sort((a,b)=>b.score-a.score || a.name.localeCompare(b.name)).slice(0, limit);
}

export function poolForecast(state) {
  return { us: roleDepth(state,"Us"), opp: roleDepth(state,"Opp"),
    lockedCount: state.locked.length, gamesLeft: gamesRemaining(state),
    availableCount: availableChampions(state).length };
}

export function coachBrief(state, ourSide = "Blue", weights = DEFAULT_WEIGHTS) {
  const step = currentStep(state);
  const oppSide = ourSide === "Blue" ? "Red" : "Blue";
  const ourComp = composition(picksFor(state, ourSide));
  const oppComp = composition(picksFor(state, oppSide));
  const cliffs = roleDepth(state,"Opp").filter(d=>d.status==="cliff");
  const ourCliffs = roleDepth(state,"Us").filter(d=>d.status==="cliff");
  const top = recommend(state, ourSide, 1, weights)[0];
  const lines = [
    "Game " + Math.min(state.game, state.bestOf) + " of " + state.bestOf + ". Series score Blue " +
      (state.score?.Blue ?? 0) + ", Red " + (state.score?.Red ?? 0) + ". " +
      state.locked.length + " champions Fearless locked.",
    step ? "Next: " + step.side + " " + step.type.toLowerCase() + " (step " + step.step + " of 20)." : "Draft complete.",
    top ? "Top " + top.type.toLowerCase() + " option: " + top.name + " (" + top.score + "). " + top.reasons.join(". ") + "." : "",
    "Our comp: engage " + ourComp.engage + ", frontline " + ourComp.frontline + ", " + ourComp.adShare + "% physical. " + ourComp.damageNote + " " + ourComp.scalingNote,
    "Opponent comp: engage " + oppComp.engage + ", frontline " + oppComp.frontline + ", " + oppComp.adShare + "% physical. " + oppComp.scalingNote,
    cliffs.length ? "Attack their " + cliffs.map(d=>d.role + " pool (" + d.depth + " playable left)").join(", ") + " with bans." : "No opponent role pool is at cliff depth yet.",
    ourCliffs.length ? "Protect our " + ourCliffs.map(d=>d.role + " pool (" + d.depth + " left)").join(", ") + ". Do not burn comfort picks early without a plan." : "Our role pools cover the games left."
  ];
  return lines.filter(Boolean).join("\n");
}

// Demo series already in game 2, so the Fearless lock is visible on first load.
export function createSampleSeries() {
  let s = createSeries(5);
  const game1 = ["Sejuani","Rakan","Varus","Aatrox","Nautilus","Leona","Vi","Orianna","Kai'Sa","Camille",
                 "Ambessa","Ahri","Azir","Ezreal","Renekton","Yone","Rumble","Sylas","Xayah","Ashe"];
  for (const name of game1) { const r = applyAction(s, name); if (r.state) s = r.state; }
  const done = completeGame(s);
  return done.state || s;
}


// Transparent draft edge. This is a composition and comfort index from the
// sample ratings, on a -100 to 100 scale. It is not a win rate and the UI
// says so. No model was trained and no result data sits behind it.
export function draftEdge(state, ourSide = "Blue") {
  const oppSide = ourSide === "Blue" ? "Red" : "Blue";
  const ours = picksFor(state, ourSide), theirs = picksFor(state, oppSide);
  if (!ours.length && !theirs.length)
    return { edge: 0, label: "No picks yet", reasons: ["Draft edge needs at least one pick."] };
  const a = composition(ours), b = composition(theirs);
  const comfort = (list, key) => list.length ? list.reduce((s,c)=>s+c[key],0)/list.length : 0;
  const balance = (comp) => 100 - Math.abs(comp.adShare - 50) * 2;
  const parts = [
    ["Engage", (a.engage - b.engage) * 0.30],
    ["Crowd control", (a.cc - b.cc) * 0.20],
    ["Frontline", (a.frontline - b.frontline) * 0.20],
    ["Damage balance", (balance(a) - balance(b)) * 0.15],
    ["Comfort", (comfort(ours,"comfortUs") - comfort(theirs,"comfortOpp")) * 6]
  ];
  const edge = Math.max(-100, Math.min(100, Math.round(parts.reduce((s,[,v])=>s+v,0))));
  const reasons = parts.filter(([,v])=>Math.abs(v)>=2)
    .map(([k,v]) => k + " " + (v>0?"+":"") + Math.round(v) + " for " + (v>0?"us":"them"));
  return { edge, label: edge >= 12 ? "Our draft reads stronger" : edge <= -12
      ? "Their draft reads stronger" : "Drafts read close",
    reasons: reasons.length ? reasons : ["No single factor separates the drafts yet."],
    ourPicks: ours.length, oppPicks: theirs.length };
}

// What if: apply one candidate now and report the concrete consequences.
// Pool depth changes for both sides, new cliff roles, draft edge move, and
// the top scored answer on the next step. Nothing is applied to the series.
export function simulateAction(state, name, ourSide = "Blue", weights = DEFAULT_WEIGHTS) {
  const step = currentStep(state);
  const applied = applyAction(state, name);
  if (applied.error) return { error: applied.error };
  const next = applied.state;
  const changes = [];
  for (const [label, side] of [["Our","Us"],["Their","Opp"]]) {
    const before = roleDepth(state, side), after = roleDepth(next, side);
    after.forEach((d,i) => {
      if (d.depth !== before[i].depth)
        changes.push(label + " " + d.role + " depth " + before[i].depth + " to " + d.depth +
          (d.status === "cliff" && before[i].status !== "cliff" ? ", now at cliff depth" : ""));
    });
  }
  const edgeBefore = draftEdge(state, ourSide).edge;
  const edgeAfter = draftEdge(next, ourSide).edge;
  if (edgeAfter !== edgeBefore)
    changes.push("Draft edge " + edgeBefore + " to " + edgeAfter + " (index, not win rate)");
  const nextTop = recommend(next, ourSide, 1, weights)[0] || null;
  return { name, type: step.type, side: step.side, changes,
    note: step.type === "Ban"
      ? "A ban only removes " + name + " for this game. It returns next game, so it does not burn their pool."
      : name + " locks for both teams for the rest of the series if picked now.",
    nextTop: nextTop ? { name: nextTop.name, type: nextTop.type, side: nextTop.side, score: nextTop.score } : null };
}

// Series projection. Greedy and deterministic on purpose, so a coach can
// argue with the assumption: each side takes its highest comfort available
// champion in every open role, current draft picks count as burned, bans are
// ignored. It answers one question: if both teams keep taking comfort, who
// is forced onto a low comfort pick first, and in which game?
export function projectSeries(state, ourSide = "Blue") {
  const oppSide = ourSide === "Blue" ? "Red" : "Blue";
  const burned = new Set([...state.locked, ...state.draft.filter(d=>d.type==="Pick").map(d=>d.name)]);
  const currentUs = picksFor(state, ourSide), currentOpp = picksFor(state, oppSide);
  const games = [];
  for (let g = state.game; g <= state.bestOf && !state.finished; g++) {
    const taken = new Set(burned);
    const fill = (key, already) => ROLES.map(role => {
      const have = already.find(c => c.role === role);
      if (have) return { role, name: have.name, comfort: have[key], already: true };
      const options = CHAMPIONS.map(rated).filter(c => !taken.has(c.name) &&
          (c.role === role || c.flex === role))
        .sort((x,y)=> (y[key]-x[key]) || ((x.flex===role)-(y.flex===role)) || x.name.localeCompare(y.name));
      const pick = options[0] || null;
      if (pick) taken.add(pick.name);
      return { role, name: pick ? pick.name : "No champion left",
        comfort: pick ? pick[key] : 0, flex: Boolean(pick && pick.flex === role),
        forced: !pick || pick[key] < 3 };
    });
    const us = fill("comfortUs", g === state.game ? currentUs : []);
    const opp = fill("comfortOpp", g === state.game ? currentOpp : []);
    for (const p of [...us, ...opp]) if (p.name !== "No champion left") burned.add(p.name);
    const avg = (list) => Math.round(list.reduce((t,x)=>t+x.comfort,0)/list.length*10)/10;
    games.push({ game: g, us, opp, avgUs: avg(us), avgOpp: avg(opp),
      forcedUs: us.filter(p=>p.forced).map(p=>p.role),
      forcedOpp: opp.filter(p=>p.forced).map(p=>p.role) });
  }
  const firstForced = (key) => { const hit = games.find(g=>g[key].length);
    return hit ? { game: hit.game, roles: hit[key] } : null; };
  return { games, firstForcedUs: firstForced("forcedUs"),
    firstForcedOpp: firstForced("forcedOpp"),
    assumption: "Greedy comfort picks, current draft picks burned, bans ignored. A planning stress test, not a prediction." };
}

export function serializeSeries(state, ourSide = "Blue", weights = DEFAULT_WEIGHTS) {
  return { app: "fearless-ledger", version: 2, ourSide,
    weights: normalizeWeights(weights), ratingOverrides: getRatingOverrides(), state };
}

// Import is validated, never trusted. Unknown champions, duplicates, a draft
// that breaks the 20 step order, or a locked champion in the draft all fail
// with a reason instead of loading a broken series.
export function parseImported(text) {
  let data;
  try { data = JSON.parse(text); } catch { return { error: "That file is not valid JSON." }; }
  const state = data?.state || data;
  if (!state || typeof state !== "object") return { error: "No series found in that file." };
  if (![1,3,5].includes(state.bestOf)) return { error: "Series length must be best of 1, 3 or 5." };
  const known = (n) => CHAMPIONS.some(c=>c.name===n);
  const locked = Array.isArray(state.locked) ? state.locked : null;
  const draft = Array.isArray(state.draft) ? state.draft : null;
  if (!locked || !draft) return { error: "Series is missing its locked list or current draft." };
  if (locked.some(n=>!known(n))) return { error: "Locked list contains an unknown champion." };
  if (new Set(locked).size !== locked.length) return { error: "Locked list contains duplicates." };
  if (draft.length > 20) return { error: "Current draft has more than 20 steps." };
  const order = draftOrderFor(state.firstPick);
  const seen = new Set();
  for (let i=0;i<draft.length;i++) {
    const d = draft[i];
    if (!known(d?.name)) return { error: "Draft step " + (i+1) + " is an unknown champion." };
    if (locked.includes(d.name)) return { error: d.name + " is both locked and in the current draft." };
    if (seen.has(d.name)) return { error: d.name + " appears twice in the current draft." };
    if (d.type !== order[i].type || d.side !== order[i].side)
      return { error: "Draft step " + (i+1) + " breaks the tournament order." };
    seen.add(d.name);
  }
  const game = Number(state.game);
  if (!Number.isInteger(game) || game < 1 || game > state.bestOf + 1)
    return { error: "Game number is outside this series." };
  const score = { Blue: Math.max(0, Number(state.score?.Blue)||0),
                  Red: Math.max(0, Number(state.score?.Red)||0) };
  const clinch = Math.ceil(state.bestOf/2);
  const seriesWinner = score.Blue>=clinch ? "Blue" : score.Red>=clinch ? "Red" : null;
  return { state: { bestOf: state.bestOf, firstPick: state.firstPick === "Red" ? "Red" : "Blue",
      game, locked, draft, history: Array.isArray(state.history) ? state.history : [],
      score, seriesWinner, finished: Boolean(seriesWinner) || game > state.bestOf },
    ourSide: data.ourSide === "Red" ? "Red" : "Blue",
    weights: normalizeWeights(data.weights || {}),
    ratingOverrides: data.ratingOverrides || {} };
}

// --- Super cycle: Fearless modes, ban target board, series risk map ---
// Hard Fearless is the pro rule: a pick by either team locks for both.
// Soft Fearless only locks a team out of its own earlier picks. Some leagues
// and scrims run soft, so the planner can explain both without pretending
// soft is the tournament rule.
export function lockedBySide(state) {
  const out = { Blue: [], Red: [] };
  for (const g of state.history || [])
    for (const p of g.picks || []) if (out[p.side]) out[p.side].push(p.name);
  return out;
}
export function fearlessAvailability(state, mode = "hard") {
  const bySide = lockedBySide(state);
  const inDraft = new Set(state.draft.map(x => x.name));
  const blockedFor = (side) => mode === "soft"
    ? new Set([...(bySide[side] || []), ...inDraft])
    : new Set([...state.locked, ...inDraft]);
  const count = (side) => CHAMPIONS.filter(c => !blockedFor(side).has(c.name)).length;
  return { mode: mode === "soft" ? "soft" : "hard", bySide,
    blueOpen: count("Blue"), redOpen: count("Red"),
    note: mode === "soft"
      ? "Soft Fearless. Each team only loses its own earlier picks. Not the pro tournament rule."
      : "Hard Fearless. Any earlier pick is gone for both teams. This is the pro rule the planner drafts under." };
}
// Ban target board. Ranks legal bans by how much pain they cause the opponent
// pool: tendency times comfort, plus a cliff bonus when the role is thin.
// Sample ratings, printed reasons, no hidden model.
export function banTargetBoard(state, ourSide = "Blue", limit = 6) {
  const opp = ourSide === "Blue" ? "Red" : "Blue";
  const depth = roleDepth(state, "Opp");
  const depthOf = (role) => depth.find(r => r.role === role);
  return availableChampions(state)
    .map(c => {
      const d = depthOf(c.role);
      const cliff = d && d.status === "cliff" ? 25 : d && d.status === "thin" ? 12 : 0;
      const score = Math.round(c.tendency * c.comfortOpp / 5 + cliff);
      const reasons = ["Opponent comfort " + c.comfortOpp + "/5",
        "Sample tendency " + c.tendency + "%"];
      if (cliff) reasons.push(c.role + " pool is " + d.status + " at depth " + d.depth);
      if (c.comfortUs >= 4) reasons.push("Also a comfort pick for us, ban costs us too");
      return { name: c.name, role: c.role, score, reasons };
    })
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, limit)
    .map((r, i) => ({ rank: i + 1, ...r }));
}
// Series risk map. For each game still to play, how many playable options
// each role would have if one more champion per role locks every game.
// A straight line stress test, labelled as one.
export function seriesRiskMap(state) {
  const left = gamesRemaining(state);
  const rows = [];
  for (const side of ["Us", "Opp"]) {
    for (const r of roleDepth(state, side)) {
      const byGame = [];
      for (let g = 0; g < left; g++)
        byGame.push({ game: state.game + g, depth: Math.max(0, r.depth - g),
          status: r.depth - g <= left - g ? "cliff" : r.depth - g <= left - g + 2 ? "thin" : "healthy" });
      rows.push({ side, role: r.role, now: r.depth, byGame,
        firstCliff: (byGame.find(x => x.status === "cliff") || {}).game || null });
    }
  }
  return { gamesLeft: left, rows,
    note: "Assumes one lock per role per game and no bans. A stress test for shallow pools, not a forecast." };
}
// Draft clock plan. Tournament drafts run on a clock. This splits a phase
// budget into decide, confirm and buffer seconds so a coach rehearses pace.
export function draftClockPlan(secondsPerStep = 30) {
  const s = Math.min(120, Math.max(10, Number(secondsPerStep) || 30));
  return DRAFT_ORDER.map(step => ({ ...step, seconds: s,
    decide: Math.round(s * .6), confirm: Math.round(s * .25),
    buffer: s - Math.round(s * .6) - Math.round(s * .25),
    cue: step.type === "Ban" ? "Call the target and the reason" : "Call the pick and the role it fills" }));
}
