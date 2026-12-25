# Fearless Ledger

Series level Fearless Draft planner for League of Legends coaches, built as a
build for Cloud9 x JetBrains Sky's The Limit 2026, Category 2
(Macro Scouting and Draft Management). Deadline 12 January 2027, 11:00 am
Pacific Time.

## The problem

Fearless Draft removes every picked champion from the rest of a series. Coaches
plan that depletion in spreadsheets beside their draft tool. A comfort pick in
game 1 can leave a role with no playable option in game 5, and an opponent pool
that is about to run dry is exactly where bans do the most damage.

## What it does

- Runs the full 20 step tournament draft for Blue and Red, best of 3 or 5.
- Locks each finished game's picks for both teams, while bans return next game,
  matching Fearless rules.
- Tracks playable pool depth per role for both sides and flags cliff risk when
  depth no longer exceeds the games left.
- Scores the next ban or pick with written reasons: comfort, opponent tendency,
  open roles, engage and frontline gaps, damage split, denial value, and a
  preservation cost for burning a scarce comfort pick early.
- Reads both compositions for engage, crowd control, frontline, damage split
  and early versus late curve.
- Three coach sliders multiply comfort, pool pressure and save for later scoring
  terms from 0% to 200%. Moving one rescores the live step, updates the top
  call, the coach brief and the JSON export.
- Every scored option prints a what if line: pool depth change, new cliff
  roles, draft edge move, and the top scored answer on the next step.
- Projects the rest of the series with greedy comfort picks for both sides,
  average comfort per game, and the first forced low comfort pick per side.
- Draft edge index from composition and comfort, minus 100 to 100, with per
  factor reasons. It is not a win rate and says so.
- Records game winners, tracks the series score, and clinches at 3 wins in a
  best of 5. First pick order can start with Red under First Selection.
- Flex roles count as labelled pool cover. Coach data panel edits comfort and
  tendency per champion, autosaves locally, and imports validated JSON.
- All role pool depth view: Top, Jungle, Mid, ADC and Support for both sides,
  every playable champion listed with comfort, flex cover labelled, spare cover
  over games left, and Fearless locks per role.
- Opponent modelling panel: threat ranking per role (comfort times 10 plus
  tendency times 0.5), likely opponent picks, likely bans against us, pressure
  points, and the shape of their remaining comfort pool. Coach rating edits
  rescore the model.
- Comfort weighting explained on the page: the 0 to 5 scale, ban and pick
  formulas, a slider table from 0% to 200%, and a live worked example that
  rescores with the hero sliders.
- Shareable board: copy a share link that carries the full series, side,
  weights and rating edits in the link and restores the exact board on open,
  plus copy or export a plain text board summary with every role pool, the
  opponent model and the comfort maths.
- Generates a copyable coach brief and exports the series as JSON.
- Opens on a game 2 sample so the Fearless lock is visible immediately.

## Run it

Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

Then visit http://localhost:8000

## Tests

```sh
node tests/core.test.mjs
node tests/theme.test.mjs
node tests/reviewfix.test.mjs
```

36 tests cover draft order, duplicate rejection, undo, game locking, Fearless
lock versus returning bans, recommendation safety, cliff depth, composition
reading, the coach brief, series completion, coach weight scoring, clinch and
score, First Selection order, flex depth, what if simulation, draft edge,
projection, rating overrides, and validated import and export.

## Proof and roadmap

- Proof: the full draft workflow runs in this build. Roadmap: GRID data.
- Champion ratings and opponent tendency are an example dataset of 60
  champions, on the roadmap patch data and not GRID data. Competitors with GRID
  access already show real tendencies with sample sizes. The production step
  is swapping in GRID exports and real team comfort ratings.
- The projection is a greedy stress test that ignores bans. Draft edge is an
  index from sample ratings, not a win rate.
- Proof: JetBrains IDE screenshots in `proof/` show the cloud9-jetbrains
  project open on 25 December 2026, index.html, README.md,
  menu-close-fix.js, styles.css and core.js. Roadmap: extend in WebStorm
  with JetBrains Air or Junie.
- Roadmap: registration survey and deeper JetBrains Air or Junie workflow.

See `RESEARCH.md` for rules, rubric, past winners and sources.

## Super cycle depth page

Ban target board, series risk map, and a hard versus soft Fearless
explainer with live open pool counts. Open the hamburger menu, Ban targets
and risk. Sample ratings, printed reasons, draft edge is an index.

## JetBrains proof

![index.html in JetBrains IDE](proof/jetbrains-1.jpg)

The `proof/` folder holds five JetBrains IDE screenshots of this project
captured 25 December 2026: index.html, README.md, menu-close-fix.js,
styles.css and core.js. The live site shows the same gallery in its
JetBrains proof section.
