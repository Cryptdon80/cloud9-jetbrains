# Research notes, Cloud9 x JetBrains Sky's The Limit 2026

Checked 23 December 2026 against the official Devpost pages and the JetBrains blog.
This prototype is not registered and not submitted. Registration is blocked on
survey answers only DoN can give truthfully, covering JetBrains use, JetBrains Air
use and AI habits. No answers were invented.

## Official facts

- Registration and submission: 17 November 2026, 11:00 am Pacific Time, to
  12 January 2027, 11:00 am Pacific Time. Judging 27 January to 3 February 2027.
  Winners on or around 8 February 2027.
- Prize pool $25,000 cash. Best of each of the three categories gets $6,000, a
  $100 Cloud9 store gift card, a one year JetBrains All Products Pack, a GRID
  Premium package, a GDC ticket and a paid GDC trip for one. Runner up in each
  category gets $2,000 plus gift card and pack. Bonus prize for Best AI-Powered
  Workflow Story gets $1,000 plus gift card and pack.
- Every project must be built using at least one JetBrains tool: a JetBrains IDE
  such as IntelliJ IDEA, PyCharm, WebStorm, Rider or DataGrip, JetBrains Air, or
  AI Coding Agent Junie. Other editors may be used alongside.
- Category 1 is VALORANT and Game Changers tactical scouting, utility placement
  and operator profiling. Category 2 is League of Legends macro scouting and
  draft management, with blueprints for an automated macro scouting tool or a
  modular draft organizer supporting Fearless Draft. Category 3 is an event mini
  game, Rider recommended. GRID data is available and optional in every category.
- The AI workflow prize is a bonus tied to a Category 1 to 3 entry. A generic AI
  coding tool on its own fits no category, which is why this prototype is a
  Category 2 coaching tool with a workflow story to write later, not the reverse.
- Submission needs a public repo with an open source licence, a working demo or
  judge accessible build, a text description naming the JetBrains tools used, a
  methodology write-up, and a public YouTube demo video up to 3 minutes.
  Committing the .idea, .junie or .air folder is encouraged as tool evidence.
- Judging criteria, equally weighted in the listing: technological implementation
  (thorough, skilful JetBrains tool use in a working non-trivial build), design
  (complete coherent product, not a proof of concept), potential impact (real
  problem, real audience), quality of the idea (creative and novel), and
  presentation (video shows it working end to end and explains who it is for).

## What won last round, and what it teaches

The 2025 round drew 2,293 registrations and 180 projects. Category winners were
C9 StratOS (assistant coach), Spector (automated scouting reports for VALORANT
and League of Legends), Cloud9 Draft Assistant (AI drafting assistant predicting
picks and bans), and Junie's Arcade (event game). Bonus awards went to a clear
process blog post, a polished video, and detailed Junie product feedback.

Lessons applied here:

1. Winners solved a named coaching workflow end to end, with visuals a coach can
   read at a glance. This prototype leads with the draft board and pool bars, not
   a chat box. The Category 1 brief says the same thing in plain words: instead
   of a chat-bot prompt format, show the insight visually with evidence.
2. A single draft predictor already won. Rebuilding it would score low on quality
   of the idea. Fearless Ledger attacks the series level problem beside it: pool
   depletion across a best of five, cliff roles, and the preservation cost of an
   early comfort pick. That is the novel claim, and it is testable in code.
3. Presentation and process writing won their own prizes. Budget time for the
   3 minute video and an honest AI workflow case study after real JetBrains tool
   use, instead of treating them as leftovers.

## Fearless Draft rules used

- Standard tournament draft per game: ban phase 1 (Blue first, 3 each), pick
  phase 1 (Blue 1, Red 2, Blue 2, Red 1), ban phase 2 (Red first, 2 each), pick
  phase 2 (Red 1, Blue 2, Red 1). Ten bans and ten picks per game.
- Fearless adds one series rule: a champion picked in an earlier game is
  unavailable to both teams for the rest of the series. Bans do not carry over.
  By game 5, 40 champions are locked by earlier picks plus 10 fresh bans.
- First Selection in current pro play lets a team choose side or pick order, so
  the planner lets the coach set which side is theirs instead of assuming Blue.
- Depth logic follows directly: if a role has no more playable options than
  games left, one ban or one forced pick can break the plan. That is the cliff
  warning, and it is why ban scoring rewards attacking a thin opponent pool.

## JetBrains Air context for the workflow story

JetBrains describes Air in IDEs as one place to run parallel coding agent
sessions (Junie, Codex, Claude Agent, Gemini, Copilot and other ACP agents),
track which session needs input, give agents separate Git worktrees, and review
changes with IDE inspections, tests and line anchored Code Notes. The bonus
prize asks exactly for that story: how work was split between agents, what
context was provided, and how changes were reviewed. None of that has happened
for this prototype yet, so no workflow claim is made anywhere in the product.
After DoN answers the registration survey and codes arrive, the honest route is
to rebuild and extend this in WebStorm with Air or Junie, keep the evidence
folder, and write the case study from what actually happened.

## Sources

- Official hackathon page: https://cloud9.devpost.com/
- Official rules: https://cloud9.devpost.com/rules
- Submission specifics: https://cloud9.devpost.com/details/submission-specifics
- JetBrains announcement: https://blog.jetbrains.com/blog/2026/11/17/sky-s-the-limit-the-cloud9-jetbrains-global-hackathon-is-back
- JetBrains winners recap: https://blog.jetbrains.com/blog/2026/04/16/sky-s-the-limit-hackathon-180-projects-connecting-developers-and-esports
- Cloud9 case study: https://cloud9.gg/case-study/jetbrains-hackathon/
- JetBrains Air in IDEs: https://blog.jetbrains.com/ai/2026/11/air-in-jetbrains-ides-ga
- Fearless Draft explainer: https://blog.loltheory.gg/what-is-fearless-draft/
- Draft order explainer: https://blog.tourivers.com/league-of-legends-draft-and-bans-explained/

## Competitor check, 23 December 2026

Two Category 2 entries are already public and ahead on data evidence.
Draft Room (GitHub, Kai2008114) scouts from GRID data with sample sizes,
game number pick rates, macro objective analysis and a Fearless room with a
live win chance bar. Fearless Draft HQ (Devpost, published 29 November 2026)
ingests the GRID starter dataset, 745 series and 1,739 games, shows team
tendencies with evidence cards suppressed on thin samples, tracks side swaps
and series score, and was built with Junie with the guidelines committed.

What that means here. Do not compete on invented tendency numbers. The
ground this prototype can defend is series level planning that neither entry
leads with: preservation cost of an early comfort pick, what if consequences
per scored option, a greedy projection to game 5, flex cover, and coach
owned editable ratings. The gaps that still lose points are named in
IDEAS.md: no JetBrains tool evidence yet, no GRID data, 60 champions not
the full roster, and no demo video.

Sources checked this pass:
- https://cloud9.devpost.com/details/submission-specifics
- https://github.com/Kai2008114/draft-room-fearless-scouting
- https://devpost.com/software/fearless-draft-hq
- https://proban.gg/lol/fearless-draft

## Super cycle addendum, 23 December 2026

A live competitor is already public: c9-draft-room on GitHub, built on the
GRID starter data with 727 series and 1,695 games. It reports presence, pick
and ban rates, Wilson intervals, synergy and matchup lift, and it models
hard Fearless, soft Fearless and standard draft modes. That sets the bar in
plain sight. Any claim of real pick rates from this prototype would be false
next to it, and none is made.

What changed in the build because of that:

- Hard versus soft Fearless explainer with live open pool counts. The pro
  rule stays the drafting rule. Soft is labelled a scrim rule, not passed
  off as the tournament format.
- Ban target board. Legal bans ranked by opponent comfort, sample tendency
  and cliff pressure on the role pool, with the cost to our own pool printed.
- Series risk map. Role depth projected game by game as locks accumulate,
  labelled a stress test, not a forecast.
- Draft clock plan in core, splitting each step into decide, confirm and
  buffer seconds for rehearsal.

The honest gap remains data and JetBrains tool evidence. GRID exports swap
into the coach data panel, and the build must be extended in a JetBrains
tool with the evidence folder committed before this can be submitted.
