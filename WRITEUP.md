# Fearless Ledger writeup notes

Category 2, macro scouting and draft management. Deadline 12 January 2027,
11:00 am Pacific Time.

Contact: stillj046@gmail.com

## Story in one line

Fearless Draft turns a best of five into a shrinking pool problem. Fearless
Ledger plans the whole series, not one draft: locks, pool cliffs, ban
targets, risk map and a coach brief, with every score printing its reasons.

## Demo path, under 3 minutes

1. Open on the game 2 sample. Ten champions already locked, visible at once.
2. Move a scoring slider. The top call, brief and export rescore live.
3. Open the ban target board. Show a ban that attacks a cliff pool and the
   printed cost to our own pool.
4. Toggle hard versus soft Fearless. Show the pro rule clearly.
5. Series risk map, then export the series JSON and reimport it.

## Rubric map

- Technological implementation: tested scoring engine, live rescoring,
  local persistence, JSON import and export, and a 35-test suite.
- Design: complete planner loop, depth page between games, mobile first.
- Potential impact: coaches plan depletion in spreadsheets today.
- Quality of the idea: series level pool depletion, beside last round
  single draft assistant winner.
- Presentation: video shows the loop end to end, with the evidence and
  roadmap below shown on camera.

## Proof and roadmap

Proof today: the live planner runs the full series workflow in the browser,
scores print their reasons, and the engine is covered by 35 automated tests.
The coach data panel already accepts team ratings, so real team numbers or
GRID exports can replace the 60-champion sample set without changing the
workflow.

Roadmap:

1. Validate with coaches: backtest the planner against completed series and
   record where its calls would have changed the draft.
2. Connect approved data: load GRID or team exports through the coach data
   panel and refresh ratings per patch.
3. Expand coverage: grow the champion pool and add patch-aware updates.
4. Publish the evidence pack: demo video, test results, screenshots and a
   development log, ready ahead of the submission deadline.
