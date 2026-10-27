# BLUE BALLS — Immersion & Intensity Overhaul (orchestrated, single pass)

You are the orchestrator. You have subagents. The goal of this run is to ship every item below in
one pass, in parallel where the plan allows, with a working, verified game at the end. Speed matters,
but a broken game or a regressed frame rate is a failed run. Follow the phases in order.

---

## 0. Ground truth about the project

- One game file: `index.html` (about 634 lines, very long lines, dense style). Everything lives in one
  IIFE inside a `<script>` at the bottom. CSS is in a `<style>` block in `<head>`.
- Renderer: Three.js **r186, UMD build** at `vendor/three.min.js`. There is **no** EffectComposer,
  no example passes, no module loader. `file://` opening must keep working, so **no ES modules**.
- No build step, no package.json, no tests. QA is done by opening the page in Chrome.
- Game exposes `window.blueballs` (alias `window.bluefall`) with getters: `ready, state, level, quota,
  warp, weaponRank, weapon, spawned, perks, offers, targets, redBalls`. Tooling reads it. **Keep every
  existing getter and its shape.** You may add new ones.
- Saves to localStorage key `jab-bluefall-v1` (`best, sound, soundChosen`). You may add fields.
- Audio is fully synthesized in Web Audio: `ctx()`, `envelope`, `noise`, `tone`, `voice`, `sound(kind,arg)`.
  All output is mono-center through `master -> compressor -> destination`, with a `boomBus` waveshaper.
- Camera: `PerspectiveCamera(baseFov=64)` at the origin; WASD strafes it within x ±6, y ±4; it **never
  rotates** except a small roll (`bank`). Aim is a free screen-space reticle; `fire()` raycasts from the
  camera through the reticle. Shake is a render-only random jitter applied in `frame()` and removed
  after `renderer.render`.
- Enemies spawn at z ≈ −115 … −135 and move toward +z at constant speed; they stop homing at z > −18;
  at `z >= -0.8` they are deleted (shield hit if within `radius+1.3` of the camera, "Dodged" notice
  if within `radius+4`). Nothing ever passes the camera.
- Reduced-motion: `reduced.matches` already gates shake, bank, bob, warp FOV. **Every new motion or
  flash effect must respect it.** Touch: `coarse.matches`, on-screen Fire/Pulse/Pause buttons.
- Design tokens are CSS custom properties read through `token(name)`; colors are cached THREE.Colors
  via `colorOf()`. Reuse tokens; do not hardcode hex in JS.

Key anchors in the current file (line numbers will drift as you edit; search by text):

| Anchor | Line | Text to search |
|---|---|---|
| Header element | 66 | `<header><h1>BLUE BALLS` |
| Vignette div | 69 | `id="vignette"` |
| HUD root | 71 | `<div class="hud">` |
| Constants | 101 | `const WARP_TIME=3.4` |
| State object | 103 | `const state={mode:'ready'` |
| Mutable globals | 119–125 | `let ready=false,renderer,scene,camera` … `baseFov=64;` |
| Audio globals | 135 | `let audio,master,boomBus,noiseBuffer;` |
| `sound()` | 161 | `function sound(kind,arg){` |
| `explode()` | 208 | `function explode(position,color,big,quiet=false){` |
| `destroy()` | 225 | `function destroy(e,byPulse=false){` |
| `applyHit()` | 238 | `function applyHit(target,point,damage){` |
| `fire()` | 258 | `function fire(){` |
| `pulse()` | 296 | `function pulse(){` |
| `spawnBlueBall()` | 305 | `function spawnBlueBall(preview=false` |
| `spawnNext()` | 337 | `function spawnNext(){` |
| `start()/pause()/resume()/gameover()` | 354–376 | by name |
| `beginWarp()` | 400 | `function beginWarp(perkName){` |
| `update(dt)` | 401 | `function update(dt){` |
| Enemy arrival check | 427 | `if(e.mesh.position.z>=-.8){` |
| `effects(dt)` | 435 | `function effects(dt){` |
| FOV line | 467 | `const fov=baseFov+(motion?warp*30:0)` |
| Shake decay / vignette | 476 | `shake=Math.max(0,shake-dt*2.2)` |
| `frame(ms)` | 494 | `function frame(ms){` |
| Render call | 502 | `renderer.render(scene,camera);` |
| `resize()` | 508 | `function resize(){` |
| `buildHand()` | 510 | `function buildHand(side` |
| Wiring of buttons | 541 | `$('start-run').onclick=start;` |
| Keydown handler | 548 | `addEventListener('keydown',e=>{` |
| Scene init `try{` | 558 | `try{` |
| Camera/renderer creation | 561 | `camera=new THREE.PerspectiveCamera(baseFov,1,.1,460)` |
| Lights | 563 | `scene.add(new THREE.HemisphereLight` |
| Hands built | 619 | `hands=[buildHand(-1` |
| Init complete | 622 | `ready=true;$('start-run').textContent='Start run'` |
| Public API | 625 | `const gameApi={` |

---

## 1. Hard constraints (apply to every agent)

1. **Gameplay balance is frozen.** Do not change scoring, points, spawn rates, spawn probabilities,
   HP curves, speeds (except the purely visual lunge easing described in B2, which must not change
   arrival time), perks, quotas, combo rules, pulse rules, or shield rules. The one sanctioned
   exception is the capped knockback in B3; report it explicitly.
2. **Hit detection must stay exactly as accurate as today**: whatever is under the reticle gets hit.
   Any camera rotation must be in place before `raycaster.setFromCamera` runs, or must be
   render-only and removed before gameplay reads the camera, same as shake today.
3. **No dependencies, no CDN, no ES modules, no build step.** Everything stays in `index.html`
   (plus `vendor/three.min.js`). Hand-write shaders. New files are allowed only under `qa/`.
4. **`prefers-reduced-motion`**: every new camera motion, screen shake, flash, hit-stop, chromatic
   aberration, radial blur, HUD shake and visor crack animation is disabled or reduced to a static
   equivalent when `reduced.matches` is true. Audio and bloom may stay.
5. **Sound toggle**: every new sound, including music and proximity cues, obeys `record.sound` and
   stops immediately on pause, game over, and toggle-off. Nothing plays before a user gesture.
6. **Touch keeps working**: Fire/Pulse/Pause buttons, drag to aim, phone-width layout.
7. **Keep `window.blueballs` getters**. Add, never rename or remove.
8. **Performance budget**: see §6. If a feature cannot fit the budget, ship it behind a quality
   toggle that defaults off on `coarse.matches` devices, and report it.
9. **Accessibility**: keep `aria-*` attributes, focus management, `role="status"` notice; new
   buttons get labels; any new overlay that is purely decorative gets `aria-hidden="true"`.
10. Use existing helpers (`token`, `colorOf`, `smooth`, `notify`, `burst`, `tone`, `noise`) instead
    of duplicating them. Match the file's dense style; comments only where intent is non-obvious.

---

## 2. Orchestration plan

### 2.1 Why the single file matters
Every workstream edits the same 600-line file with 300-character lines. Line-based git merges of
independent edits will conflict constantly. So: **Phase 0 (you, sequentially) installs seams** —
hook arrays, a camera rig, a time scale, a render indirection, a pan-aware sound path and clearly
labelled REGION blocks. After that, each subagent writes code **only inside its own REGION block**
and registers behavior through hooks. Then merges are trivially clean.

### 2.2 Phases
- **Phase 0 — Seams** (orchestrator alone, sequential, commit when done). §3.
- **Phase 1 — Parallel workstreams** (one subagent each, each in its own git worktree on a branch
  from the Phase 0 commit). §4. Workstreams: A Camera, B Enemies, C Audio, D Presentation,
  E Post-process, F HUD, G Perf & QA harness.
- **Phase 2 — Integration** (orchestrator): merge in the order G, A, B, C, D, F, E; after each merge
  open the game and run the smoke test in §5.1. Then full QA matrix §5.2, perf §6, docs §7, report §8.

### 2.3 Rules for subagents
- Branch from the Phase 0 commit. Edit only inside `// ==== REGION <X>: … ====` … `// ==== END <X> ====`
  for your letter, plus the CSS block `/* ==== CSS <X> ==== */` and the HTML comment `<!-- ==== HTML <X> ==== -->`
  reserved for you. If you truly need to touch a line outside your region, do it, but list each such
  edit in your report with the exact before/after text so the orchestrator can re-apply it on merge.
- Register behavior with `on('hookName', fn)`. Never call another workstream's internals; read shared
  state through `state`, `enemies`, `camera`, `rig`, `timeScale`, `hooks`.
- Verify in a real browser before reporting (see §5.1). Report format in §8.

---

## 3. Phase 0 — Seams (orchestrator, do these yourself, in this order)

Work on a new branch `immersion/seams`. `index.html` currently has uncommitted edits (the
level-up picks, Splitter and Zigzag work): commit them first as `wip: current upgrades` so every
worktree starts from the same base. Leave `blue-balls-upgrades.patch` alone.

### 3.1 Hooks, rig, time scale, perf counters
Right after the `const state={…}` line add:
```js
 const hooks={preUpdate:[],postUpdate:[],preRender:[],postRender:[],onInit:[],onShot:[],onHit:[],onKill:[],onDamage:[],onDodge:[],onPass:[],onSpawnSoon:[],onSpawn:[],onLunge:[],onPulse:[],onLevel:[],onWarp:[],onMode:[],onResize:[],onAudio:[]};
 const on=(n,f)=>{hooks[n].push(f);return f;},emit=(n,a,b,c)=>{const l=hooks[n];for(let i=0;i<l.length;i++)l[i](a,b,c);};
 let timeScale=1,timeScaleHold=0; // hit-stop: frame() multiplies dt by timeScale; hold is seconds remaining
 const rig={yaw:0,pitch:0,roll:0,kick:0,fovPunch:0,lookMode:'reticle',offset:null}; // camera offsets owned by workstream A/D
 const perf={frames:0,ms:0,worst:0,last:new Float32Array(120),cursor:0};
 let compressor; // exposed so workstream C can insert a danger filter before it
```
Create `rig.offset=new THREE.Vector3()` on the line where the other scratch vectors are constructed
(`raycaster=new THREE.Raycaster();…`). In `ctx()`, assign the compressor to the module-level
`compressor` instead of a local `comp`.

### 3.2 Emit points (insert the single `emit(...)` call; do not otherwise change behavior)
- `fire()`: after `hand.recoil=1;hand.flash=1;` → `emit('onShot',side,hand);`
- `applyHit()`: after `burst(point,token('white'),7);` → `emit('onHit',target,point,damage);`
- `destroy()`: after `explode(...)` → `emit('onKill',e,pos,byPulse);`
- Enemy arrival in `update()`: inside the shield-hit branch, after `sound('damage');` →
  `emit('onDamage',e);` and in the `else if(distance<e.radius+4)` branch → `emit('onDodge',e);`.
  **Do not change the removal logic here yet**; workstream B owns it, but B needs the hook first.
- `pulse()`: after `state.pulses--;` → `emit('onPulse');`
- `spawnBlueBall()`: just before `return e;` → `emit('onSpawn',e);`
- Level advance in `update()` (the `if(intermission<=0){warp=0;state.wave++;…}` block): at its end →
  `emit('onLevel',state.wave);`
- `beginWarp()`: at end → `emit('onWarp');`
- Mode changes: add `function setMode(m){if(state.mode===m)return;const prev=state.mode;state.mode=m;emit('onMode',m,prev);}`
  and replace every `state.mode='…'` assignment (`start`, `pause`, `resume`, `gameover`,
  `offerUpgrades`, `pickUpgrade`) with `setMode('…')`. `Object.assign(state,{mode:'playing',…})` in
  `start()` becomes `setMode('playing')` right after the assign (remove `mode` from the object).
- `resize()`: at end → `emit('onResize',width,height);`
- `ctx()`: right after the audio graph is first built (inside `if(!audio){…}`) → `emit('onAudio',audio,master);`
- `update(dt)`: first line `emit('preUpdate',dt);`, last line before the closing brace `emit('postUpdate',dt);`
- Scene init: right before `ready=true;` in the `try` block → `emit('onInit');`

### 3.3 Frame loop rewrite
Replace `frame(ms)` with:
```js
 let render=()=>renderer.render(scene,camera); // workstream E swaps this for the post-process pass
 function frame(ms){
  const raw=Math.min(.04,Math.max(0,(ms-lastTime)/1000));lastTime=ms;const t0=performance.now();
  if(timeScaleHold>0){timeScaleHold-=raw;if(timeScaleHold<=0)timeScale=1;}
  const dt=raw*timeScale;
  if(ready && state.mode!=='paused' && !document.hidden){
   if(state.mode==='playing')update(dt);else if(state.mode==='ready'){for(const e of enemies){e.mesh.rotation.y+=dt*.3;}}
   effects(dt,raw);labels();
   // Render-only offsets: aim, hitboxes and dodging keep using the steady camera that update() saw.
   camera.position.add(rig.offset);camera.rotation.z=bank+rig.roll;
   const fov=baseFov+(reduced.matches?0:warp*30+rig.fovPunch);if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
   emit('preRender',raw);render();emit('postRender',raw);
   camera.position.sub(rig.offset);camera.rotation.z=bank;
  }
  const cost=performance.now()-t0;perf.frames++;perf.ms+=cost;if(cost>perf.worst)perf.worst=cost;perf.last[perf.cursor++%120]=cost;
  requestAnimationFrame(frame);
 }
```
Then: delete the old shake application lines in `frame()` and the old FOV line in `effects()`
(`const fov=baseFov+…`), change `effects(dt)` to `effects(dt,raw)`, and make UI timers
(`noticeTime`) tick with `raw`. Keep the `shake` scalar and its decay for now; workstream A replaces
it. Note `rig.yaw/pitch` are **not** applied here: workstream A applies them in `preUpdate` so
`fire()` sees the rotated camera (see A1).

### 3.4 Pan-aware sound
Change `sound(kind,arg)` to `sound(kind,arg,pan)` where `pan` is −1…1 or undefined. Add:
```js
 function panned(pan,into=master){if(pan===undefined||!audio.createStereoPanner)return into;const p=audio.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));p.connect(into);return p;}
 const panOf=v=>{projected.copy(v).project(camera);return Math.max(-1,Math.min(1,projected.x));};
```
Inside `sound`, compute `const out=panned(pan),boom=panned(pan,boomBus);` and pass `out` to every
`noise`/`tone` that currently defaults to `master`, `boom` to the ones routed to `boomBus`. Update
call sites: `explode()` → `sound('boom',big,panOf(position))`, `applyHit()` →
`sound('hit',0,panOf(point))`, `penalizeRedBall()` → `sound('damage',0,panOf(c.sprite.position))`,
shield hit → `sound('damage',0,panOf(e.mesh.position))`. Nodes are one-shot; existing `stop()`
calls free them.

### 3.5 Region blocks
Insert empty, labelled blocks so subagents have exclusive territory:
- In `<style>`, before `@media(max-width:768px)`: `/* ==== CSS A ==== */` … `/* ==== CSS G ==== */`.
- In `<main>`, right after the `#vignette` div: `<!-- ==== HTML A ==== -->` … `<!-- ==== HTML G ==== -->`.
- In the script, immediately **before** `$('start-run').onclick=start;` (all helpers and globals are
  declared above; the scene is not yet built): `// ==== REGION A: camera rig ====` / `// ==== END A ====`,
  then B … G. Region code runs at load time; anything needing `scene`, `camera` or `renderer`
  objects must run from `on('onInit')`.

### 3.6 Public API additions (orchestrator)
Add to `gameApi`:
`get perf(){const n=Math.min(120,perf.frames);let s=0;for(let i=0;i<n;i++)s+=perf.last[i];return {frames:perf.frames,avgMs:n?s/n:0,worstMs:perf.worst,drawCalls:renderer?renderer.info.render.calls:0};}`,
`resetPerf(){perf.frames=0;perf.ms=0;perf.worst=0;perf.last.fill(0);perf.cursor=0;}`,
`get timeScale(){return timeScale;}`, `get rig(){return {...rig,offset:rig.offset?rig.offset.toArray():[0,0,0]};}`.

### 3.7 Verify Phase 0
Open the game, play through level 1, confirm: aiming hits what is under the reticle, shake still
works, warp FOV still works, sounds pan (explosion on the left is louder in the left channel),
pause/resume/game-over still flow, no console errors. Commit as
`immersion: seams, hooks, pan-aware audio, perf counters`. All worktrees branch from this commit.
Record baseline perf now (§6).

---

## 4. Phase 1 — Workstreams (one subagent each, parallel)

Each spec: Purpose → Spec → Touchpoints → Acceptance. Put all code in your REGION.

### Workstream A — Camera rig: embodiment, kick, directional shake, hit-stop
**Purpose.** Make the camera behave like a head on a body.

**A1 Head coupling.** In `preUpdate`, when `rig.lookMode==='reticle'`: compute
`ax=aim.x/width*2-1, ay=1-aim.y/height*2`; `targetYaw=-ax*0.105` (≈6°), `targetPitch=ay*0.07` (≈4°).
Ease: `rig.yaw+=(targetYaw-rig.yaw)*min(1,dt*6)`, same for pitch. Then **apply to the camera
before gameplay runs**: `camera.rotation.x=rig.pitch; camera.rotation.y=rig.yaw;`. `fire()` calls
`camera.updateMatrixWorld()` before raycasting, so the raycast sees the rotation and whatever is
under the reticle is still hit, while the view visibly turns. (`frame()` only adds roll and offset
at render time.) Hands are children of the camera so they turn with it; keep their aim-sway.
Strafe lean: `rig.roll` target `-strafe*0.02`, eased at `dt*6`, on top of `bank`.
When `rig.lookMode==='mouse'` (workstream D) do nothing; D drives yaw/pitch and applies them.

**A2 Shot kick.** `on('onShot')`: `kickVel += 0.9`, `rig.fovPunch += 0.6`. Each frame `rig.kick` is a
critically damped spring to 0 (stiffness 140, damping `2*sqrt(140)`); set `rig.offset.z=rig.kick`
(camera looks down −z, so +z is backward). `rig.fovPunch *= max(0,1-dt*18)`. Clamp `rig.kick ≤ 0.08`
and `fovPunch ≤ 2.5` so Rapid Fire never drifts the camera.

**A3 Directional shake.** Replace the scalar random `shake` with a 2-D spring `shakePos/shakeVel`
in camera space. Impulses:
- `on('onKill',(e,pos,byPulse)=>…)`: direction = normalize(pos.x−camera.x, pos.y−camera.y);
  magnitude `(big?0.9:0.55)*max(.35,min(1,1+pos.z/150))` (`big` = radius>1.65 or splitter or
  hairy). Push *away* from the explosion, plus ±20% random perpendicular component.
- `on('onDamage',e)`: magnitude 1.1 away from the enemy; also a pitch impulse +0.03 (head snaps back).
- Friendly fire: keep the existing `shake=max(shake,.42)` by feeding the spring with a random direction.
Spring: stiffness 90, damping `2*sqrt(90)*0.7` (visible rebound), clamp displacement 0.35. Apply
`rig.offset.x/y = shakePos` and `rig.roll += shakePos.x*0.15`. Keep writing the legacy `shake`
scalar = spring magnitude so anything else reading it still works. Reduced motion: no spring, no
kick, no punch, no roll.

**A4 Hit-stop.** `on('onKill')`: big kill → `timeScale=.12; timeScaleHold=.055`; small kills → nothing.
`on('onPulse')` → `timeScale=.05; timeScaleHold=.12` and `rig.fovPunch+=4`.
`on('onDamage')` → `timeScale=.35; timeScaleHold=.09`. Reduced motion: hit-stop at half duration.
Fire cooldown uses `state.elapsed`, which slows during hit-stop; acceptable at these durations.

**A5 Breathing.** Replace the fixed `bob` with a 2-axis breath on `rig.offset`:
`y += sin(t*1.7)*0.006`, `x += sin(t*0.9)*0.003`; amplitude ×2.5 when `state.shield<=1` (panting).
Reduced motion: off.

**Touchpoints.** `preUpdate` (A1), `postUpdate` (springs → rig), hooks `onShot/onKill/onDamage/onPulse`.
Remove the old `bob` term from the hand placement line in `effects()` (outside your region; list it).
**Acceptance.** Aim at a far ball in a screen corner and fire: `state.hits` increments on the first
shot. The camera visibly turns toward the reticle. Each shot kicks and returns within ~0.3 s with no
accumulation under Rapid Fire. Big kills freeze briefly. A shield hit from the left shoves the view
right. With reduced motion emulated, the camera is steady and aiming is still exact.

### Workstream B — Enemies as threats: pass-bys, lunge, knockback, telegraphs, threat edges
**B1 Fly past.** Change the arrival check: the shield/dodge decision happens once when `z >= -0.8`
(set `e.resolved=true`; on a miss emit `onPass(e, side)` with
`side = Math.sign(e.mesh.position.x-camera.position.x)||1`). A missed enemy then **keeps moving**
along its last-frame velocity (store `e.vx,e.vy,e.vz`) until `z > 4`, then is removed. While
resolved it is **not targetable** and **not counted**:
- `fire()` loop skips `e.resolved` (outside your region; list it).
- `destroy()` early-returns on `e.resolved` (so a pulse never scores a passing ball).
- Level-complete check becomes `enemies.every(e=>e.resolved)` in place of `enemies.length===0`.
- `enemyCap()` comparison and the HUD "targets left" count use `enemies.filter(e=>!e.resolved).length`
  (hud signature includes it so it still updates).
- `labels()` hides resolved enemies.
Shield-hit enemies are removed immediately as today.

**B2 Lunge (visual only; arrival time unchanged).** Keep an internal linear progress
`e.s += speed*dt` and set `z = startZ*(1-ease(u))` with `u=e.s/(-startZ)`, where `ease(u)=u` for
`u<0.8` and for `u≥0.8` is `0.8+0.2*k^1.8`, `k=(u-0.8)/0.2`, blended with smoothstep over
u∈[0.75,0.85] so velocity is continuous. The x/y interpolation already uses `t` from z; derive `t`
from `u` instead so lateral motion stays smooth. Stretch along travel: `scale.z *= 1+0.35*lungeFactor`
where `lungeFactor = clamp(instantSpeed/speed − 1, 0, 1)`; restore `e.baseScale` each frame and
multiply (zigzag has non-uniform scale). Verify arrival time: log `state.elapsed` at spawn and at
resolve for 10 enemies before/after; difference ≤ one frame.

**B3 Knockback & wobble (sanctioned balance exception).** `on('onHit',(target,point,damage)=>…)`:
if `target.hp>0` and `target.maxHp>2`: `target.s -= min(3, 1.2+damage*0.3)`, cumulative cap 6 units
per enemy; set `target.wobble=1`. Each frame `wobble*=max(0,1-dt*6)`; apply
`rotation.z += sin(t*40)*wobble*0.4`, `scale.x *= 1+0.25*wobble`, `scale.y *= 1-0.2*wobble`.
Reduced motion: no wobble, knockback stays.

**B4 Spawn telegraphs.** Move the type decision one spawn earlier: when a spawn fires, immediately
choose the *next* type/cluster and angle with the **same probabilities and timing** as `spawnNext()`
does today, store them as `pending`, and emit `onSpawnSoon(type, isCluster, angle)`; when `spawnIn<=0`
spawn the pending choice at that angle (pass the angle through `spawnBlueBall`/`spawnCluster` via
`opts`; they currently roll their own). Visual telegraph (your region): for clusters, hairy,
splitter, a chevron pair `»` at the screen edge nearest the spawn angle (DOM element in `HTML B`),
fading in over 0.3 s and out on spawn, colored by type token (gold splitter, accent hairy, cyan cluster).

**B5 Threat edge indicators.** For each live unresolved enemy with `z > -40` that projects outside
the viewport (|x|>0.95 or |y|>0.9), draw a small edge pointer toward it, opacity `1+z/40`. Pool 8
DOM elements, `aria-hidden`. Also set CSS variables `--threat-left/right/top/bottom` (0…1, max
proximity of enemies in that screen quadrant) on `#arena` with `style.setProperty`, only when the
2-decimal value changes. Workstream F consumes them.

**B6 Lunge roar.** When `u` crosses 0.8 for hairy or splitter, emit `onLunge(e)`. C handles audio.

**Touchpoints.** `update()` enemy loop (outside your region; minimal edits, list them), `fire()`
filter, `destroy()` guard, `hud()` count, level-complete check, `enemyCap()` use, `labels()`,
`spawnNext()` restructure. Hooks: `onHit`; emits `onSpawnSoon`, `onPass`, `onLunge`.
**Acceptance.** Dodge a ball: it flies past the side of the screen, label hidden, score and
"targets left" unaffected, level completes. Pulse during a pass-by does not score it. Hairy hit shows
knockback and wobble. One second before a cluster, chevrons appear on the correct side. Arrival
timing matches baseline.

### Workstream C — Audio: space, proximity, danger, music
Register `on('onAudio',(audio,master)=>…)` to build persistent nodes once: `musicBus (Gain .55)`,
`cueBus (Gain 1)` → `master`; `dangerFilter (lowpass, 20000 Hz)` between `master` and `compressor`:
`master.disconnect(compressor); master.connect(dangerFilter); dangerFilter.connect(compressor)`.

**C1 Pass-by whoosh.** `on('onPass',(e,side)=>…)`: bandpass noise 1400→300 Hz over 0.35 s
(×`1/e.radius` on the start frequency), peak .5, pan automated `side*0.3 → side*1`
(`pan.linearRampToValueAtTime`); plus a Doppler sine 520→260 Hz, peak .12.

**C2 Proximity cue.** Each `postUpdate`: nearest unresolved enemy by `-z`; map `d=-z` (115…0) to tick
rate 1.5…14 Hz and pitch 220…880 Hz. Scheduler on the audio clock: when `audio.currentTime>=nextTick`
play a 20 ms click (sine, attack .004, decay .03, peak .18) panned by `panOf(nearest.mesh.position)`,
`nextTick += 1/rate`. Silent when `intermission>0`, no enemies, mode≠playing, or `d>95`. Max one
tick per frame.

**C3 Danger state.** `state.shield<=1` → ramp `dangerFilter.frequency` to 900 Hz over .4 s and start a
heartbeat: two sine thumps at 55 Hz (.09 s then .07 s, .45 s apart) every 1.1 s via `boomBus`.
Stop and ramp back to 20 kHz on recovery or mode change. Time it with `raw` dt in `postRender`
(not scaled by hit-stop).

**C4 Telegraph bass drop.** `on('onSpawnSoon',(type,isCluster,angle)=>…)` for cluster/hairy/splitter:
sine 90→38 Hz, .7 s, peak .55 via `boomBus`, panned `cos(angle)`; plus a riser (bandpass noise
400→3000 Hz, .5 s, peak .25).

**C5 Lunge roar.** `on('onLunge')`: hairy → `voice` growl (f0 140→95, .45 s, formants
`[[380,300,5,1.8],[1200,900,7,2.4],[2600,2400,8,.9]]`, peak .55, breath .08); splitter → triangle
660→220 Hz .25 s plus a noise click. Panned.

**C6 Kill-streak stingers.** `on('onKill')`: combo 3 → two rising notes (660, 990 Hz, 60 ms each);
combo 5 → three-note arpeggio plus a short noise shimmer; rate-limit one per .4 s.

**C7 Procedural music.** Step sequencer on the audio clock (lookahead .1 s, scheduled from
`postRender`). Tempo `bpm = clamp(92 + min(60, liveEnemies*4) + wave*1.5, 92, 170)`, smoothed
toward target at ≤4 bpm/s. Layers, each with its own gain faded over 1.5 s:
- L0 (always while playing): sub pulse on beats 1 and 3, sine 48 Hz, .18 s, peak .5 → `boomBus`.
- L1 (wave≥2): hi-hat, 25 ms highpass-noise on 8ths, peak .12, alternating pan ±.4.
- L2 (wave≥4): bass line, triangle, A minor pentatonic over 110 Hz, 8-step pattern, root changes
  every 4 bars by `wave%4`.
- L3 (wave≥7 or combo≥4): arpeggio stab, square through a 1.2 kHz lowpass, 16ths, peak .08.
- Intermission/warp: drop to L0 and play a 3 s riser (noise 200→6000 Hz) on `onWarp`.
Sidechain: `onKill`/`onDamage` → `musicBus.gain` to .35 then back to 1 over .35 s (`setTargetAtTime`).
Stop everything (cancel scheduled values, fade to 0 in .2 s) on `onMode` to paused/over/ready and on
sound toggle off; resume on `playing`. Add a `Music` toolbar button (append to `.toolbar` in
`onInit`), persist `record.music` (default true) via `save()`.

**Acceptance.** With headphones: left pass-by is left; proximity ticks accelerate as a ball approaches
and stop on its death; at one shield bar the mix muffles and a heartbeat starts, both stop on refill;
a bass drop precedes clusters; music tempo rises with enemy count and ducks on explosions; music
stops instantly on Pause and Sound off; nothing plays before the first click; no AudioContext
warnings.

### Workstream D — Presentation: fullscreen run, FOV, near dust, enemy light, optional mouse-look
**D1 Hide header during a run.** `on('onMode',m=>…)`: `playing`/`upgrade` → add class `in-run` to
`.app`; `paused`/`over`/`ready` → remove. CSS: `.app.in-run header{display:none}` and
`.app.in-run{grid-template-rows:minmax(0,1fr)}`. The `ResizeObserver` on `#arena` triggers
`resize()`, which re-caches the arena origin; verify aim is still correct after the toggle.

**D2 FOV.** Set `baseFov=76` (declaration is outside your region; list it). Check `handX` keeps the
hands in frame at 16:9 and at 390×844 portrait; if not, adjust the `-.72` y / `-1.6` z constants in
the hand placement line and report the new values.

**D3 Near-field dust.** 260 streaks as `LineSegments` (two vertices each, additive, `fog:false`,
color `--accent` at .6): positions random within radius 1.2…9 of the camera axis, z∈[−34,2]. Each
frame move `z += travel*0.9*dt` with the same `travel` expression `effects()` uses; length
`min(6, travel*0.03)`; reset to z=−34 with a new radius when `z>2`. Fallback to `Points` if perf is tight.

**D4 Enemy light on the hands.** One `PointLight(token('ball-blue'),0,30,1.8)` added in `onInit`.
Each `postUpdate`: nearest unresolved enemy; if `-z<26` move the light to it with intensity
`55*(1+z/26)^2`, color from the enemy's token (gold splitter, cyan zigzag), ×1.4 for hairy; else 0.

**D5 Optional pointer-lock mouse-look (default off).** Toolbar button `Mouse look: off/on`, persisted
as `record.mouselook`, hidden on `coarse.matches`. When on, a click on the arena during `playing`
calls `$('scene').requestPointerLock()`. While locked: `rig.lookMode='mouse'`, reticle fixed at center
(`setAim(width/2,height/2)` each frame), `movementX/Y` → `rig.yaw/pitch` (0.0022 rad/px, clamp yaw
±0.6, pitch ±0.45), and apply them to the camera in `preUpdate` exactly as A does so `fire()` sees
them. On unlock (`pointerlockchange`) → `rig.lookMode='reticle'`, pause the game.

**Touchpoints.** `baseFov` declaration, hand constants (if needed), `.toolbar` append, `onMode`,
`onInit`, `preUpdate`, `postUpdate`, `onResize`.
**Acceptance.** Start: header disappears, canvas fills the viewport, aim exact. Pause: header
returns. Dust streaks pass the camera and lengthen in warp. Hands glow blue as a ball closes, gold
for a splitter. Mouse-look: reticle centers, camera follows the mouse, Escape unlocks and pauses,
aiming hits. Phone layout still shows Fire/Pulse.

### Workstream E — Post-process pass (hand-written, no library)
**Purpose.** Bloom, chromatic aberration, radial warp blur, directional damage vignette, in one pass.
In `onInit`, set `render = postProcessRender`.

**E1 Targets.** `sceneRT = new THREE.WebGLRenderTarget(w*pr, h*pr, {type: HalfFloatType if
renderer.capabilities.isWebGL2 && extension available, else UnsignedByteType; samples: 4 on WebGL2})`.
Quarter-res `brightRT`, `blurA`, `blurB` (LinearFilter). Resize all in `on('onResize')`;
`pr = renderer.getPixelRatio()`.

**E2 Passes** (full-screen triangle, `OrthographicCamera(-1,1,1,-1,0,1)`, `ShaderMaterial` with
`depthTest:false, depthWrite:false`):
1. Scene → `sceneRT`.
2. Bright extract → `brightRT`: `max(0, luma − 0.78) * 1.6` with a soft knee.
3. Separable 9-tap Gaussian (0.227, 0.194, 0.121, 0.054, 0.016) H→`blurA`, V→`blurB`, then a second
   pair at double step for a wide halo.
4. Composite to screen; uniforms `tScene, tBloom, uBloom(.9), uAberration, uRadial, uDamage,
   uDamageDir(vec2), uLowShield, uTime, uResolution, uGrain`:
   - Radial blur: 8 taps from `uv` toward center, step `uRadial*0.08*dist`; `uRadial = warp`.
   - Chromatic aberration: R/B offset along the center vector by `uAberration*(0.003+0.012*dist²)`;
     `uAberration = clamp(rig.offset.length()*2 + damageFlash*3 + warp*0.6, 0, 1)`.
   - Bloom: `scene + bloom*uBloom`.
   - Vignette: base .6 corner darkening (set the DOM `#vignette` opacity to 0 while the pass is active,
     in JS, so the fallback keeps it); red tint `token('danger')` with strength
     `uDamage * smoothstep(.2, 1, dot(normalize(uv−.5), uDamageDir)*.5+.5) * edge`, where
     `uDamageDir` is the screen direction of the last shield hit (`on('onDamage')` → project the
     enemy) and `uDamage` decays 1→0 over .6 s; floor `uDamage` at `.25+.1*sin(t*5)` while
     `state.shield<=1`.
   - Grain: `(rand(uv*uTime)−.5)*.025`, off under reduced motion.
   - Color space: the RT holds linear; apply linear→sRGB in the composite (use Three's
     `#include <colorspace_fragment>` by writing to `gl_FragColor`, or `pow(c,1/2.2)`). Compare a
     screenshot against the pre-pass image: exposure within ±10%.
5. Fallback: on RT or shader failure (`material.program` missing, GL error), restore
   `render=()=>renderer.render(scene,camera)` and the `#vignette` opacity, log once, continue.

**E3 Quality tiers.** `record.quality = 'high'|'low'|'off'`, default `coarse.matches?'low':'high'`.
`low` = bloom at ⅛ res, one blur pair, no radial blur, no grain. `off` = direct render. Toolbar button
`FX: high` cycles. Auto-degrade: if the 120-frame `avgMs` exceeds 14 ms, step down one tier once per
level and `notify('Graphics lowered for smoothness',1.2)`.

**E4 Double tint.** Neutralize the `scene.background` damage lerp in `effects()` while the pass is
active (set a flag the orchestrator can read; or leave it and document). Choose and report.

**Acceptance.** Start-screen screenshot before/after: bloom halos on balls and nebulae, no banding,
exposure within ±10%. Warp: radial streaking. Shield hit from the left: red bloom on the left edge
fading in ~.6 s. One shield bar: slow red pulse. Window resize: no stretching. Frame cost added:
`high` ≤ 2.5 ms at 1080p desktop, `low` ≤ 1.2 ms. `FX: off` matches the pre-pass image.

### Workstream F — Diegetic HUD & visor
**F1 Perspective.** CSS on existing `.hud` children: `.score-block{transform:perspective(900px) rotateY(9deg)}`,
`.wave-block{… rotateY(-9deg)}`, `.bottom-hud{… rotateX(6deg)}`; thin bevel via `::before` (`--border`
at 40% alpha), faint scanline `repeating-linear-gradient` at 6% alpha. Keep `tabular-nums`.
Under 768px reduce to ≤3deg.

**F2 Reactive HUD.** `on('onDamage')`: add `hud-hit` to `.hud` and `.bottom-hud` for 450 ms →
keyframe jitter (±3px, ±1deg), brightness flicker (1→1.6→.7→1), red border flash. `on('onKill')`
with combo≥3: `#combo` scale pulse 1→1.25→1 over 220 ms and color toward `--white` at ×5. Score glow:
brief `text-shadow` on `#score` via a class toggled from `onKill`. `@media (prefers-reduced-motion: reduce)`
disables the keyframes, keeps the color flash.

**F3 Cracked visor.** `HTML F`: `<svg id="visor" aria-hidden="true">` covering the arena,
pointer-events none, 4 groups of hand-drawn crack polylines radiating from 4 edge points (stroke
`--white` .35 alpha 1.2 px, inner `--cyan` .5 px, soft drop-shadow filter). Group k shows when
`state.maxShield − state.shield ≥ k`, drawn on with a 120 ms stroke-dashoffset animation; fade out
over 600 ms on refill. Track in `postUpdate` against a cached shield value. Add a faint glass sheen
(one radial-gradient div, 4% alpha) at the top-left so the visor reads as glass at full shield.

**F4 Threat vignette.** Consume B's `--threat-left/right/top/bottom`: four edge gradients whose
opacity is the variable ×.55, color `--danger` mixed 50/50 with `--ball-blue`. Complementary to E's
red damage vignette; keep both.

**Acceptance.** HUD reads as a tilted cockpit panel; a shield hit jolts it and flashes borders;
combo 3+ pulses; cracks accumulate per missing bar and heal on refill; threat edges glow on the side
a ball approaches from; everything static under reduced motion.

### Workstream G — Perf overlay, QA harness, debug API (merge first)
**G1 Perf overlay.** If `location.search` includes `perf=1` or `debug`, show a small monospace box
(`HTML G`) under the HUD: 120-frame avg/worst ms, FPS, live enemies, `renderer.info.render.calls`,
triangles, `renderer.info.memory`, `timeScale`, `audio?.state`. Update 4×/s from `postRender`.

**G2 Debug API.** Add `debug` to `gameApi` (outside your region; list it): `{ spawn(type,x,y,z),
damage(), setShield(n), kill(i), warp(), setMode(m), setQuality(tier), key(k,down), contextLoss() }`.
All no-ops unless `?debug` is present or `window.__BB_DEBUG__===true`.

**G3 QA scripts.** Create `qa/smoke.md` (the §5.1 steps) and `qa/console-smoke.js`: pasted into
DevTools with `?debug`, it starts a run, waits 2 s, fires at each `blueballs.targets` screen position
via synthetic `pointerdown`/`pointerup` on `#scene`, asserts `state.hits>0`, forces a shield hit,
asserts `shield` decremented, asserts `perf.avgMs` under budget, pauses, and prints PASS/FAIL lines.

**Acceptance.** `?perf=1` shows live stats; `?debug` enables the API; the smoke script passes on the
Phase 0 build.

---

## 5. Phase 2 — Integration & QA (orchestrator)

### 5.1 Smoke test (after every merge; ≤3 minutes)
1. Open `index.html` via `file://` **and** via a static server (`python -m http.server`); both work.
2. Console: zero errors.
3. Start run → header hides, reticle aims exactly: click a ball in the top-left quarter and confirm
   `blueballs.state.hits` increments.
4. Kill 10 balls: directional shake, hit-stop on big ones, audible panning.
5. Shield hit (debug API): HUD jolts, red vignette on the correct side, visor crack; heartbeat only at ≤1 bar.
6. Dodge a ball: it passes beside you with a whoosh; "targets left" unaffected; level completes.
7. Clear a level: upgrade screen, warp with radial blur and FOV; music drops to L0, riser plays.
8. Pause/resume, Sound off/on, Music off/on, FX tier cycle, reduced-motion emulation (DevTools →
   Rendering): camera steady, aim exact.
9. `?perf=1`: record avg ms at level 3 with ~12 enemies.

### 5.2 Full QA matrix
- Desktop Chrome 1920×1080 and 2560×1440; resize mid-run.
- Device emulation iPhone 14 Pro (390×844, DPR 3, touch) and Pixel 7: Fire/Pulse/Pause work, FX
  defaults to `low`, header hide/show, hands in frame, no horizontal scroll.
- Keyboard-only run (space, arrows, E, P, 1/2/3).
- Tab away and back: pause fires, audio fully silent while paused.
- 10-minute soak to level 8+: `renderer.info.memory` stable, DOM node count stable, no audio-node
  leak (count created vs. stopped nodes with a debug counter if feasible).
- `debug.contextLoss()` → existing error path still works with the post pass installed.
- Run `qa/console-smoke.js` on the final build.

### 5.3 Merge order and conflicts
Merge G, A, B, C, D, F, E. After each, re-apply the subagent's "edits outside my region" if the merge
dropped them, then run §5.1. After B, re-verify A's aim accuracy. After E, re-run perf.

---

## 6. Performance budget
Baseline on the Phase 0 build: `?perf=1`, level 3, record `avgMs`/`worstMs` on desktop 1080p and in
iPhone emulation. Targets after all merges:
- Desktop 1080p FX high: `avgMs ≤ baseline + 3.0`; `worstMs ≤ 16` outside explosions.
- Desktop FX low: `≤ baseline + 1.5`.
- Mobile emulation FX low: `avgMs ≤ 12`.
- No per-frame allocations in hot loops (no `new THREE.Vector3` in `update/effects/postUpdate`);
  reuse scratch vectors. No per-frame layout reads; use cached `width/height`. DOM writes only on change.
If over budget: reduce counts (dust 260→140, blur taps, pointer pool) before cutting features; report it.

---

## 7. Docs and git
- Update `README.md`: new feel features, Music/FX/Mouse-look toggles, `?perf=1`/`?debug`,
  reduced-motion behavior, quality tiers, QA scripts.
- Add a ≤12-line comment block at the top of the script: hook names and what emits them, and the
  REGION convention.
- Commit per phase on `immersion/*` branches; final result on `immersion/all`. Do not push; do not
  touch `main`.

---

## 8. Reporting (every subagent; orchestrator's final report)
```
Workstream: <letter> — <name>
Status: done | partial (what is missing and why)
Edits outside my region: <exact before → after text, one per line> | none
Verified in browser: <acceptance items actually observed>
Not verified: <items> — <why>
Perf: avgMs before/after on my worktree (level 3, ?perf=1)
Known issues / follow-ups:
```
The orchestrator's final report adds: merge order, conflicts resolved, QA matrix results, final perf
table (desktop high/low, mobile low), wall-clock time per phase, and anything cut for budget.
