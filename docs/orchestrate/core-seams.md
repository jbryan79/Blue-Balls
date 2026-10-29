# core-seams (BLUE BALLS, step 1 of 4): work record

Branch `worktree-task-core-seams`. The worktree was created at `877364f`, two commits behind `main`. It did not have the stages,
Exit run or the design contract the task depends on, so I fast-forwarded it to `main` (`f3eb880`) before starting. That was a plain
fast-forward with no merge commit.

## What I built (all in core `index.html`, outside the A–I regions, unless noted)

Every seam is an outer-scope `const` or `function` of the game IIFE, so REGIONS J, K and L can call them. All of them are listed in
the seam comment at the top of the script.

| Seam | Signature / shape | Notes |
|---|---|---|
| `STORE_ITEMS` | frozen `[{id,tab,name,prices:[...],desc}]` | ids `trigger`(3) `promotion`(2) `dense`(3) `seeker`(1) `plating`(3) `pulsecell`(1) `recycler`(prices `[0]`) `fivespread` `orbiter` `hive` `sweaty` (1 each). Tier n costs `prices[n-1]`. Tabs: `Guns`, `Rounds`, `Shields`, `Blue Balls`. Items and price arrays are frozen. |
| `loadBank(raw)` | `-> {wallet,vault,goal,owned,equipped,lifetime}` | Each number must be a finite JS number ≥ 0 and is floored, so strings, NaN, Infinity and negatives become 0. Unknown ids are dropped and tiers capped at `prices.length`. `owned.recycler` is always 1. `goal` is a known item id or `null`. `equipped` must be an owned `Blue Balls` item, otherwise `'recycler'`. |
| `record.bank` | as above | Loaded from `r.bank` in the existing save parse. A missing bank gives the empty default. `save()` persists it unchanged (it stringifies `record`). Bests, difficulty, sound, music and FX are untouched. |
| `mods`, `applyMods()` | `{cooldown,damage,hitArea,killsPerRank,shield,pulses}` | Cooldown ×1/(1+.06t), damage +t, hitArea 1.1 with `seeker`, killsPerRank 50−5t, shield +t, pulses +t. Runs at script load and at every `start()`. The store task must call `applyMods()` after a purchase. |
| `weaponRank()` | `min(5, floor(kills / mods.killsPerRank))` | The HUD's "kills to upgrade" uses `mods.killsPerRank`. |
| `weaponDamage()` | `+ (rank<5 ? mods.damage : 0)` | Dense Rounds is off at rank 5, as the contract says. |
| `weaponCooldown(rank=weaponRank())` | new helper | `COOLDOWNS[rank] × .88^rate × mods.cooldown`. It also replaces the array literal that `fire()` used to allocate on every call. |
| hit test | `× mods.hitArea` | Applied to BETA hit spheres only. ALPHA spheres are unchanged, so Seeker Tips cannot add friendly fire. This is a judgement call, flagged below. |
| `start()` | shield/maxShield `5+mods.shield`, pulses `2+mods.pulses`, pulseCap `3+mods.pulses` | Also calls `reset()` on every registered variant. |
| `registerVariant(id, impl)` | `impl={fire(start,end,target,damage),update(dt),reset()}` | `start` and `end` are shared vectors (`start` is the reused muzzle point), so clone them before keeping them. With Punch-Through, `fire` is called once per pierced target. Accepts only `Blue Balls` ids other than `recycler`. At rank 5, `bolt()` calls `fire` on the equipped variant for BETA hits and misses. A shot stopped by an ALPHA (`red=true`) always flies as the core Recycler ball, so the penalty rule stays in core. With nothing registered, or `'recycler'` equipped, the old path runs unchanged. `update(dt)` runs for every registered variant on each playing frame, after the enemy loop. A throwing variant is logged once (like a hook) and does not stop the frame. Once a variant has `failed` set, `bolt()` falls back to the core Recycler ball instead of firing nothing. |
| `damageEnemy(e,damage,point,src='child')` | `-> boolean` | Works only on live members of `enemies`, and only while playing. It goes through the existing `applyHit`. |
| `applyHit(target,point,damage,src='gun')` | 4th arg added | Stores `target.hitBy`. The Recycler landing passes `'recycled'`. |
| `e.killedBy` | `'gun'|'recycled'|'child'|'pulse'` | Set in `destroy()` just before `emit('onKill')`. It is `'pulse'` for pulse kills, otherwise `e.hitBy` or `'gun'`. A debug kill reads as `'gun'`. |
| `contactHit(e)` | `-> true if the run ended` | The shield-hit code (shield −1, combo reset, flash, burst, shake, sound, `onDamage`, notice, remove, game over) was moved here from the update loop. The core loop and custom enemies both call it. |
| `e.custom` | | The core enemy loop `continue`s before resolve, coast, approach, lunge, pass or contact. REGION B's lunge lives in `advanceEnemy`, which only that loop calls, so it is skipped too. Hit tests, labels, pulse, `destroy()` and `targets` are unchanged. A custom enemy's region must also run its own hit flash (the `e.flash` countdown and the `hitMaterial`/`baseMaterial` swap), as the seam comment says. |
| `e.uncounted`, `countedEnemies()` | | The level clear and the "targets left" HUD count use `countedEnemies()`. `liveEnemies()` is unchanged, so pulse availability, the swarm cap and music still see these enemies. |
| `registerSpawner(type, fn)` | `fn(x,y,z,opts) -> enemy` | `debug.spawn(type,...)` falls back to it for any type not in `LABELS`. |
| Hooks | `onPenalty(redBall)`, `onRunEnd(lines)`, `onLevelClear(wave)` | `onPenalty` fires in `penalizeRedBall` after the charge. `onRunEnd` fires in `gameover()` (game over and Exit run), and the pushed lines are joined under the results text. `onLevelClear` fires once, right before `offerUpgrades()` (which starts the upgrade screen or the warp). |
| REGION A | | Now uses `on('onPenalty')` for the friendly-fire shove instead of polling `state.penalties`. `seenPenalties` is removed. Behaviour is the same, including under reduced motion. |
| `targets` | `+ uncounted`, `+ phase` | `phase` is passed only when it is a string. Core enemies already use a numeric `e.phase` as the zigzag weave offset, so TRAITORS must use the string values. |
| Debug (REGION G) | `spawn(type,x,y,z,opts)`, `grant(n)`, `setRank(r)`, `setOwned(o)`, `weaponStats()` | `opts={custom,uncounted}` flags a core ball. `grant` adds to the wallet only and saves; `lifetime` is left to the economy task. `setRank(r)` sets kills to `round(r·mods.killsPerRank)`. `setOwned(o)` loads o through `loadBank`, then calls `applyMods()` and saves. `weaponStats()` returns `{rank,cooldown,damage,hitArea,killsPerRank}`. `loadBank(raw)` is the pure clamp (no record or save change). |
| `blueballs.bank` | getter | A copy of `record.bank`, with `owned` copied too. Mutating it changes nothing in the game. |
| Regions | `REGION J: store and vault`, `REGION K: traitors` | Empty JS, CSS and HTML marker pairs, added after I. |

## Files changed

- `index.html`: the core seams above, plus the REGION A hook, the REGION G debug helpers and the empty J/K markers. "In plain words"
  blocks are in the top seam comment and next to the REGION A change.
- `qa/check.js`: the region loop is now `ABCDEFGHIJK`, and `bank` is in the getter list. It has an "In plain words" block.
- `qa/harness.html`: a new "Core seams" section before the errors line, with an "In plain words" block.
- `README.md` (QA and debugging) and `qa/smoke.md` (Debug API): the new getter and debug helpers.
- `docs/orchestrate/core-seams.md`: this file.

## Verification

- `node qa/check.js --no-browser`: 4 PASS.
- `node qa/check.js` (full headless Chrome): **72 PASS, 0 FAIL, exit 0**, run twice in a row. The new checks:
  - grant +100 is saved; the bank copy is isolated;
  - `killedBy` is `gun` for a debug kill and `pulse` for a pulse;
  - the rank-5 Recycler is unchanged with no variant (kill source `recycled`);
  - `onRunEnd` lines appear in `#results`;
  - an uncounted custom enemy does not block the level clear (one `onLevelClear`, mode `upgrade`);
  - modifiers give shield 8/8, pulses 3/4, cooldown .135/1.18, rank-0 damage 3, hit area 1.1, rank 4 at 199 kills and 5 at 200, and
    rank-5 damage without Dense Rounds;
  - owned resets to `{recycler:1}`;
  - after a real iframe reload, an old save gets the empty bank with bests and difficulty kept, and a garbage bank is clamped;
  - a valid bank (with `hive` equipped) survives a reload.
- One run of the first version timed out waiting for the third iframe reload. Follow-up: the valid-bank case now goes through the pure
  `debug.loadBank` (no reload). Only two reloads remain, each waiting for the iframe `load` event and then polling for up to 30 s.
- Follow-up gate, two runs in a row:
  - run 1: `exit 0 · 72 PASS · 0 FAIL`
  - run 2: `exit 0 · 72 PASS · 0 FAIL`
- Final gate: `node qa/check.js` five times in a row after the seam-comment update (variant `fire` gets shared vectors that must be
  cloned, and is called once per pierced target):
  - run 1: `exit 0 · 72 PASS · 0 FAIL`
  - run 2: `exit 0 · 72 PASS · 0 FAIL`
  - run 3: `exit 0 · 72 PASS · 0 FAIL`
  - run 4: `exit 0 · 72 PASS · 0 FAIL`
  - run 5: `exit 0 · 72 PASS · 0 FAIL`
- The failed-variant fallback in `bolt()` has no harness check. `registerVariant` isn't reachable from outside the IIFE, and REGION L
  should test it once a variant exists.

## Open or uncertain

- Confirmed by the orchestrator with the store and variant tasks:
  - Seeker Tips widens BETA hit spheres only.
  - A rank-5 shot that an ALPHA stops is always a core Recycler ball.
- "In plain words" lines also sit beside `weaponCooldown`/`COOLDOWNS`, `start()`, `contactHit`, the debug helpers and the
  failed-variant fallback.
- `onPenalty` is emitted after `removeRedBall(c)`, so the ball is already out of `redBalls`. Its `sprite.position` is still valid.
- Performance was not measured on a device. The per-frame additions are one allocation-free count loop, a `for…in` over the (usually
  empty) variant map, and an `includes` check in `contactHit`. `fire()` no longer allocates the cooldown array.
