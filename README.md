# Fearless Ledger

Series level Fearless Draft planner for League of Legends coaches, built for
Cloud9 x JetBrains Sky's The Limit 2026, Category 2 (Macro Scouting and Draft
Management). Deadline 12 January 2027, 11:00 am Pacific Time.

Live demo: https://cryptdon80.github.io/cloud9-jetbrains/

Contact: stillj046@gmail.com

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
  factor reasons.
- Records game winners, tracks the series score, and clinches at 3 wins in a
  best of 5. First pick order can start with Red under First Selection.
- Flex roles count as labelled pool cover. Coach data panel edits comfort and
  tendency per champion, autosaves locally, and imports validated JSON.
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
```

24 tests cover draft order, duplicate rejection, undo, game locking, Fearless
lock versus returning bans, recommendation safety, cliff depth, composition
reading, the coach brief, series completion, coach weight scoring, clinch and
score, First Selection order, flex depth, what if simulation, draft edge,
projection, rating overrides, and validated import and export.

## Proof and roadmap

Proof today: the live planner runs the full series workflow in the browser,
every score prints its reasons, and the engine is covered by an automated
test suite. The coach data panel already accepts team ratings, so real team
numbers or GRID exports can replace the 60-champion sample set without
changing the workflow.

Roadmap:

1. Validate with coaches: backtest the planner against completed series and
   record where its calls would have changed the draft.
2. Connect approved data: load GRID or team exports through the coach data
   panel and refresh ratings per patch.
3. Expand coverage: grow the champion pool and add patch-aware updates.
4. Publish the evidence pack: demo video, test results, screenshots and a
   development log, ready ahead of the submission deadline.
