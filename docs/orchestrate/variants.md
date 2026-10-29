# variants (BLUE BALLS, step 4 of 4): work record

Branch `worktree-task-variants`. The worktree was created at `877364f`, behind `main`, without steps 1–3 or the spec. I fast-forwarded it to
`main` (`6a88f16`) before starting (plain fast-forward, no merge commit).

## What I built (REGION L, CSS L, HTML L)

All four variants live in `// ==== REGION L: blue ball variants ====` and register through `registerVariant`. They share one tick and one
`reset()`, and a frame guard makes the shared tick run only once per frame.

- **Pools.** Every ball kind has one `InstancedMesh` over fixed typed arrays: primary 128, seekers 320, orbiters 400, minis 128, hives 3 and
  rain drops 4×18.
- **Pool sizing** (follow-up item 3). Every ball pool is **sized so it cannot fill at the top fire rate**. That rate is Trigger Tuning III
  plus Hair Trigger ×3, a .0375 s cooldown or 26.7 shots/s. Punch-Through ×2 calls `fire()` for up to 3 targets, so up to 80 calls/s. Flight
  time is at most .65 s.

  | pool | worst case | size |
  |---|---|---:|
  | primary | Sweaty's 2 balls × 80/s × .61 s = 98 | 128 |
  | seekers | 4 × 80/s × .9 s = 288 | 320 |
  | orbiters | 3 × 80/s × (.65 s riding + 1.0 s chasing) = 396 | 400 |
  | minis | one at once per new hive (≤ 80/s) plus 3 hives × 5/s, × 1.0 s = 95 | 128 |

  To make the orbiter bound fit, their chase life was cut from 1.6 s to 1.0 s (70 units of travel, well past the 25-unit search range).
  The primary pool also keeps its graceful fallback as a safety net. Hives (3) and rain columns (4) are hard caps by design: the oldest one
  ends early. The arithmetic sits in a comment above the constants. It is not tested at the true max rate, because there is no debug helper
  for in-run perks; the harness peaks at the default rate were 4/128, 40/320, 30/400 and 5/128.
- Slots are reused, and the mesh `count` follows the highest live slot. Nothing is allocated per frame: no vectors, arrays or
  closures in the tick, and nearest-target searches write into fixed slots. Each mesh starts with one zero-size instance, so the menu frames
  compile its shader before the first shot. `reset()` (called by the core's `start()`) empties every pool, hive and rain column.
- **Primary ball.** Same speed and target tracking as the Recycler ball (`max(.13, dist/230)` s). It lands through
  `damageEnemy(...,'recycled')`. If the pool is full, the hit lands at once so a shot is never lost.
- **Five-Spread.** A 100% centre ball. Four 60% seekers fly at ±6° and ±12° (around world up) and steer gently toward the live enemies
  closest to the aim line inside an 8° cone, preferring targets other than the shot's own. With none, they steer at the shot's target.
- **Orbiter.** A big 100% ball (scale .5) with three 50% orbiters riding it. On landing they chase the three nearest other enemies within 25
  units. With none in reach they vanish.
- **Hive Ball.** Lands (or stops 60 units out on a miss), hovers 2.5 s and fires a 30% mini at the nearest enemy within 35 every 0.2 s,
  starting at once. Then it pops with a small blue particle burst. At most 3 hives; the oldest pops early.
- **Sweaty Balls.** Two 100% balls ±0.6 units apart (perpendicular to the aim, horizontal). Each leaves a rain column where it lands (or at
  60 units): radius 3 in x/z, ±5 in y, 1.2 s, 25% to every live enemy inside every 0.25 s, starting at once. A ball landing inside a live
  column refreshes it instead of opening a new one. At most 4 columns; the oldest ends early. Drops are an instanced sunflower pattern
  falling through the column.
- **ALPHA rules.** Children (seekers, orbiters, minis, rain) only call `damageEnemy`, which accepts `enemies` members only, and they only
  sweep-test against `enemies`. They target TRAITORS in every phase. A shot an ALPHA stops never reaches a variant (core rule), so the
  penalty path is unchanged. Rain sets `excite=2` s on any ALPHA inside a column. For as long as it lasts, the ALPHA drifts sideways 30% faster
  (`+vx·0.3·dt` on top of the core's move), its glow sprite grows ×1.45, and it wobbles in scale (no wobble under reduced motion). It stays
  red with its ALPHA label and is never damaged or charged.
- **Kill source.** Primary landings use `'recycled'`; every child hit uses `'child'`.
- **Readability.** Primary balls and hives use ball blue with a strong cyan emissive. Children are flat cyan (the gun's own colour). Rain
  drops are additive cyan. None use red.
- **Debug helpers** on `blueballs.debug.variants`:
  - `state`: pool use against capacity, hives, rain columns, excited ALPHAS, failed variants.
  - `arena()`: clears the field and stops natural spawns, ALPHAS and the level clear.
  - `spawnAlpha(x,y,z,vx)`: a parked ALPHA.
  - `alphas`: ALPHA positions, moods and labels.
- **Two small core touches** (outside REGION L, each with an "In plain words" line):
  - The HUD weapon line names the equipped variant at max rank (`Weapon MAX · Hive Ball · Power 2`) instead of always "Recycler". The
    name is cached in `hudVariant` and only looked up when the equipped id changes. `hud()` is signature-gated, but the signature changes
    on every score or kill, so the cache avoids a `STORE_ITEMS.find` on each redraw.
  - The zero-size warm-up beside `mesh()` in REGION L now has its own "In plain words" lines.
  - Enemy HP labels round up (`Math.ceil`), because child and rain damage is fractional (e.g. 0.6) and the label would otherwise show
    long decimals.

## Files changed

- `index.html`: REGION L (JS), CSS L and HTML L markers (both empty), plus the HUD and HP-label touches. "In plain words" blocks sit at
  the top of REGION L, beside the zero-size warm-up, the HUD line and the HP label.
- `qa/check.js`: `L` added to the region loop, with an updated "In plain words" block.
- `qa/harness.html`: a new "Blue ball variants" section with an "In plain words" block. The old store check's message now matches the real
  behaviour (Five-Spread's aimed ball kills as `recycled`).
- `qa/perf-variants.js` (new, manual tool): a headless CDP frame-time sampler for each weapon, with an "In plain words" block.
- `qa/perf.md`, `qa/smoke.md` (items 28–33, debug list), `README.md` (Blue Ball variants section, debug list, regions A–L).
- `docs/orchestrate/variants.md`: this file.

## Verification

- `node qa/check.js --no-browser`: 4 PASS.
- `node qa/check.js`, two runs in a row on the final code:
  - run 1: `exit 0 · 188 PASS · 0 FAIL`
  - run 2: `exit 0 · 188 PASS · 0 FAIL`
  - After the follow-up (pool resize, orbiter chase 1.0 s, HUD cache, warm-up plain words), two more runs in a row:
    - run 3: `exit 0 · 188 PASS · 0 FAIL`
    - run 4: `exit 0 · 188 PASS · 0 FAIL`

    The damage lines were identical in runs 3 and 4.
  (162 existing checks plus 26 new; the console check reports no page errors.)
- New harness checks (all stepped with `debug.tick`; natural spawns stopped with `variants.arena()`; parked custom/uncounted test balls):
  - **Each variant fires:** 200 rank-5 shots each with no page errors and no failed variant. Peak pool use:

    | variant | peak use |
    |---|---|
    | Five-Spread | seekers 39/160, primary 2/48 |
    | Orbiter | orbiters 39/128 |
    | Hive | minis 4/64, hives 3/3 |
    | Sweaty | primary 4/48, rain 4/4 |

    A new run empties every pool for each variant.
  - **Damage** (seeded `Math.random` with mulberry32(20261029), the same field of 30 hairies and 10 BETAS at z −42, the same aim script:
    the target nearest the screen centre, fire whenever the cooldown allows, 75 frames plus 15 to land; effective damage, overkill not counted).
    The numbers were identical in every run:

    | weapon | dmg/s | kills/s |
    |---|---:|---:|
    | Recycler | 12.2 | 2.22 |
    | Five-Spread | 31.0 | 3.61 |
    | Orbiter | 35.8 (36.7 before the chase life went to 1.0 s) | 3.89 |
    | Hive | 23.8 | 2.78 |
    | Sweaty | 21.8 | 3.61 |

    Every variant beats the Recycler.
  - **ALPHA safety:** five ALPHAS parked 2.8 units above five BETAS, 4 s of firing per variant. Penalties stayed 0, all 5 ALPHAS remained
    with their labels, and children landed 38–89 hits per variant. Sweaty rain excited all 5 ALPHAS. An excited ALPHA with vx 1 drifted at
    exactly 1.300 units per game second.
  - **Hive cap:** peak 3 hives over 5 s of fire.
  - **Render smoke:** each weapon drew 40 FX-high frames with 4 TRAITORS live (topped up each frame), with no errors.
  - **Put back:** Recycler equipped, `owned` `{"recycler":1}`, difficulty Intermediate, `Math.random` restored.
- Perf: `node qa/perf-variants.js 5` (headless SwiftShader, numbers in `qa/perf.md`). In steady state every variant costs 1.0–1.7 ms CPU per
  frame, about the same as the Recycler, with 4 TRAITORS live (and 3 hives for the Hive Ball). The harness cannot time frames, because the
  gate's `--virtual-time-budget` freezes `performance.now()`. That is why the sampler is a separate CDP script without virtual time.

## Open or uncertain

- **First Hive Ball use hitch (SwiftShader):** one 190–255 ms frame early in the first Hive run of a session. Seen with sound on in 5 of 6 (absent in the post-resize re-run)
  sessions and with sound off in 1 of 3. It never repeats in the same session, and the cause is not isolated. The zero-size warm-up should
  rule out its own shaders. Not measured on a real GPU; worth a check with DevTools Performance on desktop and Android.
- **Not measured on devices:** desktop FX ultra and Android FX low with Hive Balls and 4 TRAITORS (`qa/smoke.md` item 33). The headless
  numbers say nothing about the display rate or the FX auto-degrade.
- **Not checked by eye:** readability on every stage. Variant balls were never screenshotted, so the cyan-on-blue look is untested against
  the Neon Megacity and Molten Core backdrops (smoke items 28–32).
- **Balance:** Orbiter and Five-Spread out-damage Sweaty Balls (the priciest) in the scripted test. That test packs targets tightly and
  aims at one target, which favours seekers. Sweaty's rain follows the contract numbers exactly (radius 3, 25% / 0.25 s), so a stronger
  Sweaty would need a contract change. Hive DPS depends on the cap: when firing constantly, each hive lives about 0.2 s before the next shot
  pops it, so most of its minis come from the first-at-once rule.
- **Judgement calls:**
  - Hive minis and rain fire their first shot or tick at once. Without that, constant fire would never let a hive or column act, and it
    would not beat the Recycler.
  - A Sweaty ball landing in a live column refreshes it, instead of stacking a new column and a new immediate tick.
  - The rain column is vertical (radius in x/z, ±5 in y).
  - Five-Spread's fan turns around world up.
- The failed-variant fallback in `bolt()` still has no harness check. Forcing a variant to throw logs `console.error`, and the gate counts
  console errors as FAIL.
- Worktree started behind `main` (fast-forwarded, see top).

## Orchestrator follow-up (after the worker's two retries)

The worker didn't make two of the review fixes, so the orchestrator made them in this branch:
- **Sweaty pair:** each ball of a pair now opens its own rain column. The new `mate[]` array records
  each ball's twin, and `rain.src` records which ball made each column, so a twin never just
  refreshes its partner's column. A later shot landing in a live column still refreshes it. New
  harness check: one shot opens 2 columns.
- **Hive hover:** the oldest hive pops early only once it has hovered `HIVE_MIN` = 1 s. Otherwise the
  landing ball is just its 100% primary hit, with no new hive. New harness check: under constant fire,
  a hive still hovers ≥ 1 s (measured 1.12 s).
- **Damage table after the change** (seeded, same field as above):

  | weapon | dmg/s |
  |---|---:|
  | Recycler | 12.2 |
  | Five-Spread | 31.0 |
  | Orbiter | 35.8 |
  | Hive | 19.7 |
  | Sweaty | 21.1 |

  Sweaty doesn't gain much in this packed-field test, because the 4-column cap means two shots' worth
  of columns under constant fire. Balance is still an open item: the 15,000-buck Sweaty Balls is not
  the strongest variant.
- `node qa/check.js`: 190 PASS, 0 FAIL.
