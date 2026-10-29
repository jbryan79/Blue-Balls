# traitors (BLUE BALLS, step 3 of 4): work record

Branch `worktree-task-traitors`. The worktree was created at `877364f`, behind `main`, without steps 1 and 2 or the spec. I fast-forwarded it to
`main` (`217c691`) before starting (plain fast-forward, no merge commit).

## What I built (REGION K, CSS K, plus the menu line and scene aria-label)

- **Spawning.** `const TRADER_FIRST_STAGE=2`. Stage step = `floor((level-1)/4) - 2`, not wrapped, so counts keep growing after level 21. Per level
  `min(6, step+1)`; live cap `min(4, step+2)`. The k-th TRAITOR is due when `enemiesSpawned` reaches about `quota*(k+1)/(count+1)*.85`, and only
  while a live slot is free (so a level can end before a 5th or 6th appears if the player leaves 4 alive; shot on sight, the full count spawns).
  Spawners `TRAITOR` and `traitor` are registered, so `debug.spawn('TRAITOR')` works.
- **Enemy shape.** Members of `enemies` with `type:'traitor'`, `kind:'TRAITOR'`, string `phase`, `custom`, `uncounted`, hp 1, radius 1.22 (the
  100-point BETA size). Points are 300 in red/warn and 100 in blue, so a Caught kill pays 3x. They are never in `redBalls`, so the ALPHA penalty
  cannot happen. Pulse, hit tests, labels and `targets` work through the core.
- **Phases.** Red 7 / 5.5 / 4.5 / 3.5 s by difficulty (drifts sideways in the lane, bobs, creeps forward, stops at z -22). Warn is exactly 1.0 s:
  two red/blue flashes a second (limit 3) with a four-beep cue made from the shared `tone`/`panned` helpers. Under `prefers-reduced-motion` it is a
  steady red-to-blue fade on per-slot materials and the rim stops pulsing. Blue uses the core's approach, `lungeEase`, lunge hook and
  `contactHit(e)`; a miss coasts past like a dodged BETA.
- **Look.** Lime label (`--traitor`, class `node-label traitor`, bold, dotted underline) and a slowly pulsing (0.7 Hz) blue back-face rim shell on
  the red ball. Meshes, rims, glow materials and labels are a pool of 8 built in `onInit`; a spawn only picks a free slot.
- **Level flow.** `onLevelClear` marks live TRAITORS resolved and flies them off (the core's upgrade mode removes resolved enemies at once). A new
  run clears the pool and plan. `onLevel` resets the plan.
- **Docs.** Menu line under the hint, scene `aria-label` and README text updated; `qa/smoke.md` items 26-27; `qa/perf.md` section.
- **Debug helpers** (REGION K, on `debug.traitors`): `plan(level)`, `state`, `constants`, `setLevel(n,quota)` (a big quota keeps a test level open).
- Hopper: REGION J's `killValue` already pays 4 red/warn and 2 blue; verified in the harness (4 and 2 on the hopper).

## Files changed

`index.html` (REGION K, CSS K, menu line, aria-label), `qa/harness.html` (new TRAITORS section), `README.md`, `qa/smoke.md`, `qa/perf.md`, this file.
"In plain words" blocks are beside the JS, CSS and menu line and at the top of the harness section.

## Verification

- `node qa/check.js`, two runs in a row after the final change:
  - run 1: `exit 0 · 162 PASS · 0 FAIL`
  - run 2: `exit 0 · 162 PASS · 0 FAIL`
- Also run twice with `BB_CHROME_FLAGS='--force-prefers-reduced-motion'`: 162 PASS, 0 FAIL, no console errors (checks the steady-blend path runs).
- New checks: plan table including levels 25+ and the caps; played counts at levels 8, 9, 13, 17, 25 both left alone (live never above the cap, hits the
  cap) and shot on sight (exact count); red/warn/blue timing on all four difficulties within one 0.04 s tick; targets entry fields; no penalty with the
  real gun path; Caught red and warn pay 300 x combo and 4 bucks, blue 100 x combo and 2; pulse kills red and blue at 50 each; blue contact costs one shield
  with `onDamage` for a traitor; level clear with live TRAITORS (clears once, none remain, no penalty); label class, text, colour vs ALPHA and BETA and
  contrast at least 16:1 on all five stage backgrounds; pool of 8 refuses the ninth and frees every slot.
- Real browser (Chrome, FX high, GPU, `?perf=1`) with 4 live TRAITORS: 0.69 ms CPU avg, 7.3 ms worst, about 150 fps (`qa/perf.md`).
- Screenshots on Event Horizon and Molten Core: lime label and blue rim read clearly against the stage; ALPHA stays plain red, BETAS stay blue.

## Open or uncertain

- Visual readability was checked by eye only on Event Horizon and Molten Core. The other stages are covered by the contrast number and by
  `qa/smoke.md` item 26, not by a screenshot. Reduced motion was checked by the harness run, not by eye.
- FX ultra, FX low and Android were not measured, and I never built the APK.
- TRAITOR kills count toward weapon rank like any kill.
- The red-phase z stop (-22) and drift speeds are my judgement; tune in `spawnTraitor` / `tickTraitors` if playtesting wants a different blue approach.
- Worktree started behind `main` (fast-forwarded, see top).
