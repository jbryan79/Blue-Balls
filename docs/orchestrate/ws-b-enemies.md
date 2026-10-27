# Workstream B: enemies as threats (task `ws-b-enemies`)

```
Workstream: B — Enemies as threats (pass-bys, lunge, knockback, telegraphs, threat edges)
Status: done
```

**Balance exception: B3 knockback.** A hit that leaves a multi-hit enemy (`maxHp>2`) alive pushes it back along its path by `min(3, 1.2+damage*0.3)` units of linear progress, capped at 6 units per enemy (`e.knock`). Because the enemy has further to travel, it arrives later. Nothing else about balance changed: scoring, spawn odds and cadence, HP, speed, quotas, combo, pulse and shield all behave as before.

## What I did
- **B1 Fly past.** The arrival branch now sets `e.resolved=true`.
  - On a shield hit the enemy is removed immediately, as before.
  - On a miss the code emits `onPass(e,side)` (after the unchanged `onDodge`). The ball then coasts on its last-frame velocity (`e.vx/vy/vz`, with z speed floored at `e.speed`) and is removed once `z>4`.
  - Resolved enemies skip homing, lunge and weave (`coastEnemy`). Their labels are hidden by the existing `labels()` guard.
  - When the game enters `upgrade` mode, any balls still flying past are removed so none stay frozen in front of the camera behind the overlay.
- **B2 Lunge.** Each enemy keeps a linear progress value `e.s += speed*dt`, seeded in `onSpawn`. Its drawn z is `startZ*(1-lungeEase(u))`, and the x/y `t` comes from `u`. Stretch: `scale.z *= 1+0.35*lungeFactor`, rebuilt each frame from `e.baseScale` (cloned once at spawn).
  - **Decision (blend window).** I moved the smoothstep blend from u∈[0.75,0.85] to **[0.8,0.9]**. Below 0.8 the curve equals `u`, so a blend that is already half on at 0.8 makes the speed jump. A numeric check of the spec window found a speed step of 0.5×; [0.8,0.85] makes the ball briefly move backwards (min speed −0.10×); [0.8,0.9] is continuous and monotone. The speed dips to 0.26× and ends at 1.8×.
  - **Decision (gates use linear progress).** The homing cut-off (`z<-18`) and the arrival check (`z>=-0.8`) read the linear progress `startZ+e.s`, not the eased z. This makes them exactly the old conditions (old z was `startZ+Σspeed·dt`). If the eased z were judged instead, arrival would come about 0.36/speed s late (≈1.4 frames at level 1), which breaks the ≤1 frame rule. At the moment of judgement the drawn z is about −0.45 instead of −0.8, which is not noticeable.
- **B3 Knockback & wobble.** Handled in an `on('onHit')` hook as specified. Wobble decays by `wobble*=max(0,1-dt*6)` and sets `rotation.z = sin(elapsed*40)*wobble*0.4` (set, not `+=`, so it cannot drift; base z rotation is 0). It also squashes x/y. Under reduced motion there is no wobble, but knockback still applies.
- **B4 Spawn telegraphs.** `spawnNext()` now spawns the pending choice and then rolls the next one with the same odds (`pickSpawn()`, the same cluster-every-third rule and the same per-wave thresholds) and emits `onSpawnSoon(type,isCluster,angle)`. For a cluster, `type` is `'beta'`. It only pre-rolls while `enemiesSpawned<quota`, so a level never shows a telegraph for a spawn that won't happen. `pendingSpawn` is reset on `onLevel` and on `onMode('playing')` from `ready`/`over`.
  - The chevron `»` uses two `.spawn-tele` elements that alternate, so one fades out on spawn while the next fades in (0.3 s opacity transition). Colors: cyan for clusters, accent for hairy, gold for splitters. Each is placed on the screen edge in the direction of a typical spawn point for that angle, projected through the camera (so a strafed camera still gets the right side), and rotated to point inward.
- **B5 Threat edges.** A pool of 8 `.threat-pointer` elements, moved by transform only. Writes happen only when the rounded position, angle or opacity changes, and `hidden` is toggled only when visibility flips. `--threat-left/right/top/bottom` are set on `#arena` only when the 2-decimal value changes. All are reset and hidden when leaving `playing`.
- **B6 Lunge roar.** `onLunge(e)` fires once per hairy or splitter enemy when `u` first reaches 0.8.

## Files changed
- `index.html`: REGION B JS, CSS B, HTML B (`#threat-layer`, `aria-hidden`), plus the outside edits below.
- `docs/orchestrate/ws-b-enemies.md` (this file).

## Edits outside my region (exact before → after)
1. `spawnBlueBall()`: `const angle=Math.random()*Math.PI*2,spread=preview?12:17+Math.random()*10;` → `const angle=opts.angle!==undefined?opts.angle:Math.random()*Math.PI*2,spread=preview?12:17+Math.random()*10;`
2. `spawnCluster()` signature: `function spawnCluster(preview=false){` → `function spawnCluster(preview=false,angle=Math.random()*Math.PI*2){`. In the same function, `const angle=Math.random()*Math.PI*2,spread=preview?12:17+...` → `const spread=preview?12:17+...`. The `preview` call at init still rolls its own angle through the default.
3. `spawnNext()` restructure. The old body (direct cluster/type roll) is replaced by a comment, `let pendingSpawn=null;`, a new `function pickSpawn(){…}` holding the identical thresholds, and:
   `function spawnNext(){const p=pendingSpawn||pickSpawn();pendingSpawn=null;if(p.cluster)spawnCluster(false,p.angle);else spawnBlueBall(false,null,0,0,p.type,{angle:p.angle});spawnEvents++;if(enemiesSpawned<quota){pendingSpawn=pickSpawn();emit('onSpawnSoon',pendingSpawn.type,pendingSpawn.cluster,pendingSpawn.angle);}}`
   The old `spawn()` call for a beta becomes `spawnBlueBall(false,null,0,0,'beta',{angle})`, which is equivalent.
4. Enemy loop in `updateCore()`. The motion and arrival block is replaced; see `git diff` on this commit. In summary:
   - New first line: `if(e.resolved){coastEnemy(e,dt);if(p.z>4)removeEnemy(e);continue;}`
   - Homing gate: `e.mesh.position.z<-18` → `e.startZ+e.s<-18`
   - `e.mesh.position.z+=e.speed*dt;const t=…` → `const t=advanceEnemy(e,dt);`
   - Velocity store plus `poseEnemy(e,dt)` added
   - Arrival gate: `e.mesh.position.z>=-.8` → `e.startZ+e.s>=-.8`, with `e.resolved=true`
   - The shield-hit branch now holds `removeEnemy(e);if(state.shield<=0){gameover();break;}`
   - The miss branch keeps `emit('onDodge',e);notify('Dodged',.5)` and adds `emit('onPass',e,Math.sign(p.x-camera.position.x)||1)`
   - `e.mesh.position` is aliased as `p`

## Verification
- `node qa/check.js`: all PASS (syntax, regions, api, init, start, aim, pause/resume, sound, 0 page errors, 0 console errors).
- **Arrival time** (B2, required numbers). I injected a temporary log into scratch copies only (never into the repo file) that records `state.elapsed` at spawn and at resolve, and ran both builds in real-time headless Chrome over CDP for 12 enemies each. "expected" = `(-startZ-0.8)/speed`. The measurement bound is ±1 frame, because the spawn frame's dt is counted or not depending on whether the spawn came from `start()` or `updateCore()`.

  | build | n | diff (s), travel − expected | frame dt | worst \|diff\|/dt |
  |---|---|---|---|---|
  | before (HEAD 765d3fb) | 12 | +0.0162, −0.0161, +0.0005, −0.0064, −0.0016, −0.0171, −0.0115, +0.0006, −0.0167, −0.0198, −0.0072, −0.0247 | 0.028–0.040 | 0.74 |
  | after | 12 | +0.0369 (first ball, spawned by `start()`), −0.0187, −0.0291, −0.0218, −0.0283, −0.0111, −0.0282, +0.0016, −0.0120, +0.0002, +0.0045, −0.0277 | 0.028–0.040 | 0.96 (vs its own arrival frame) |

  Every arrival in both builds is within one frame of the analytic time. By construction the arrival condition is the same expression as before (`startZ+Σspeed·dt ≥ −0.8`).
- **Behaviour**, in real-time headless Chrome on a scratch copy that exposed `on`/`enemies`/`spawnBlueBall`. All PASS:
  - Dodge by strafing: `onPass` fired (side ±1). The ball stayed resolved in the world for 6 frames, its label stayed hidden, it reached z 3.75 and was removed after z>4.
  - "targets left" equals live+quota−spawned.
  - Pulse during a pass-by scored +300 for 6 live balls; the passing ball survived and was not scored. This was measured in run 2; run 3 skipped the pulse step because of a test guard.
  - Hairy knockback: s −1.5 per hit with damage 1, `knock` capped at exactly 6, wobble = 1 after each hit, x-scale ×1.2.
  - Threat pointer visible for a close ball off the right edge (opacity 0.38, pinned to the right edge, rotate 0). `--threat-right=0.37` set on `#arena`.
  - Cluster telegraph: chevron direction matches the actual cluster center (cos 0.993 with the camera strafed to x=6). It led the spawn by 1.20 s, and no chevron was left on after the spawn.
  - 0 page errors.

## Not verified
- I did not look at the game by eye in a headed browser, so the visual feel (stretch amount, wobble look, chevron and pointer styling, the pass-by sweeping off the side of the screen) was checked only by measuring state and DOM, not visually.
- Reduced-motion was not toggled live. The code skips wobble when `reduced.matches` is true.
- I did not run real hairy or splitter spawns from the level-5+ spawn tables (the hairy ball was spawned directly), and did not exercise the `onLunge` emit with a listener.

## Perf
Headless SwiftShader only, so the numbers are informational. Over about 28 s of game time, real-time frame pacing was the same before and after: 932 frames / 27.3 s vs 948 frames / 28.1 s. The `qa/check.js` perf line is dominated by software GPU noise. There are no per-frame allocations: the scratch `projected` vector and a `Float32Array(4)` are reused, `baseScale` is cloned once per spawn, and DOM writes happen only on change. One `camera.updateMatrixWorld()` call per frame is added in `postUpdate`.

## Known issues / follow-ups
- The stretch is applied to the mesh's local z (as specified). Because balls tumble, the stretch axis rotates with the ball rather than staying on the world travel axis. A world-aligned stretch would need a parent group per enemy.
- Knockback is an instant jump in progress, so the ball visibly pops back by about 1.5–3 units.
- The first spawn of each level (spawnIn 0.1 s) and the second spawn of a run are never telegraphed, because nothing is pending yet.
- For other workstreams: `onPass` follows `onDodge` for near misses and fires for every miss. `onSpawnSoon` passes `type='beta'` for clusters. `--threat-*` variables are on `#arena` as 0.00–1.00 strings.
