# Difficulty tiers, paint splatter, performance pass — design

Date: 2026-10-27. Status: implemented 2026-10-28 (REGION H in `index.html`; tests in `qa/harness.html`; numbers in `qa/perf.md`).

## Context

The force-field feed mechanic (commit e6a4698) was reverted in 056721e because it made the ALPHA
interaction buggy. This spec replaces it with three pieces of work the user asked for: four
difficulty tiers, white paint splatter when BETA balls are hit, and a performance pass. The game is
a single-file three.js shooter (`index.html`, vendored `vendor/three.min.js`) with an Android WebView
wrapper; everything below lives in `index.html` unless stated.

Constraints carried from the request:
- Difficulty changes **enemy pressure only**. Scoring, enemy HP, perks, shield, pulse charges and the
  level quota formula are untouched.
- Paint on the visor is a difficulty device: harder tiers get more of it and it is harder to clear.
- The hands wipe the visor between shots; there is no new input to learn.
- Everything must run on the FX `off` tier (Android low-end), so the visor paint is scene geometry,
  not a post-process effect.

## 1. Difficulty tiers

A constant table drives every tier-dependent number. No tier logic is inlined elsewhere.

| key          | label        | speed | spawnGap | capOffset | visorChance | visorSize | wipesToClear | wipeSpeed |
|--------------|--------------|-------|----------|-----------|-------------|-----------|--------------|-----------|
| beginner     | Beginner     | 0.80  | 1.30     | −4        | 0           | —         | 1            | 1.0       |
| intermediate | Intermediate | 1.00  | 1.00     | 0         | 0.25        | small     | 1            | 1.0       |
| hard         | Hard         | 1.15  | 0.85     | +2        | 0.55        | medium    | 2            | 1.0       |
| expert       | Expert       | 1.30  | 0.70     | +4        | 0.80        | large     | 3            | 0.8       |

- `speed` multiplies BETA forward velocity (all enemy types, including shards and hairy balls) and
  the `travel` star-field speed so the tunnel reads faster too.
- `spawnGap` multiplies the spawn interval (`spawnIn` reset value); the `.2` floor stays.
- `capOffset` is added to `enemyCap()`; result clamped to a minimum of 6.
- `intermediate` reproduces today's game exactly (all multipliers 1, offset 0).
- Selection: four buttons in a `menu-difficulty` row on the start overlay, above the Start button.
  The active one has `aria-pressed="true"`. Disabled while a run is paused (Resume keeps the tier).
- Persistence: `record.difficulty` (default `intermediate`), and `record.bestBy[tier]` holds the best
  score per tier. `record.best` remains the all-tier best for backward compatibility with saved data.
  HUD "best" shows the current tier's best.
- HUD: the wave block shows `Level 3 · Hard`. The results panel names the tier.
- Public API: `blueballs.difficulty` (getter returns the key), `blueballs.setDifficulty(key)` allowed
  only when `state.mode` is `ready` or `over`; hook `onDifficulty(key, prev)`.

## 2. Paint on hit (world)

BETA balls are full of white paint. Visuals use the existing pools (`burst` particle points, the
instanced `shardMesh`, sprite materials); no per-frame allocation.

- **Hit, not kill:** a white splat sprite spawns at the impact point, oriented to the camera,
  scales from 0.3 to 1.2 world units in 120 ms, then fades over 400 ms. A 10-particle white droplet
  burst with gravity (−9 on y, applied in the particle update) accompanies it. The ball's material
  blends toward a white "leaking" blotch: a per-enemy `paint` value 0..1 (+0.25 per hit) feeds the
  existing hit tint so damaged balls look splotched.
- **Kill:** the big version: 28 droplets, a 2.4-unit splat, and the shard pieces for that explosion
  use a white paint colour instead of the ball colour.
- **Pulse kills** use the small version per ball (pulse already clears many at once; avoid a
  particle spike).
- Droplets that cross the visor depth (camera-space z > −1.1) and were born within 12 world units of
  the camera are candidates for the visor (section 3). Their particle is retired at that moment.

## 3. Paint on the visor

- A camera-parented plane (`visorQuad`) sits at z = −1.1, sized to fill the view at that depth
  (recomputed on resize/FOV punch so it always covers the frame). Material: custom `ShaderMaterial`,
  transparent, `depthTest:false`, `depthWrite:false`, `fog:false`, `renderOrder 10`.
- Draw order: BETAs resolve at z ≈ −0.8, nearer than the hands (−1.6), so the quad cannot be
  depth-tested behind the hands. Instead the hand materials are flagged `transparent:true`
  (opacity 1) with `renderOrder 20`, so they join the transparent pass after the quad and always
  read in front of the paint, while the paint covers balls at any depth. Hands keep their own depth
  test so fingers still occlude the palm.
- Texture: a 512×512 (256 on the low tier) 2D canvas → `CanvasTexture`. Blotches are drawn on the
  canvas only when paint lands or a wipe clears a band; `needsUpdate` is set only then.
- Blotch sizes by tier: small 40–70 px, medium 70–110 px, large 100–160 px (at 512). Each is a
  white fill with 4–7 lobes and a soft 6 px edge drawn as a radial gradient.
- Drip: the shader offsets the texture lookup downward by `uDrip * weight` where `weight` is the
  texture's alpha at the sample, so heavy blobs sag more. `uDrip` grows 0.012/s while paint is
  present and resets on full clear. No canvas re-upload for drips.
- Landing rule: when a candidate droplet (section 2) reaches the visor depth, roll
  `Math.random() < visorChance`; on success draw a blotch at the droplet's projected screen
  position. Beginner's chance is 0 so the quad is never even shown on that tier.
- Coverage: `visorCoverage()` returns the fraction of texture alpha > 0.5, computed from a 32×32
  coarse mask kept in JS alongside the canvas (no `getImageData` per frame). Exposed as
  `blueballs.state.visor` for the harness and the perf overlay.
- The DOM reticle stays visible above the paint; the targets behind paint are hidden. That is the
  difficulty.

## 4. The wipe

- State: `wipe = {armed, t, hand, swipesLeft}`.
- While fire is held (`pointerFiring || touchFiring || keyboard fire`), paint accumulates and no
  wipe starts. A running wipe is cancelled by a new shot (the hand snaps back to its grip pose over
  80 ms).
- When fire has been released for 300 ms and `visorCoverage() > 0`, the hand that did **not** fire
  last starts a swipe: it moves to the upper near corner on its side, sweeps across the view to the
  opposite side along a slight arc, and returns, total 320 ms × (1 / `wipeSpeed`). The hand pose
  during the swipe is the existing group with rotation.x pitched up 0.9 rad and the recoil value
  held at 0 so it reads as an open palm.
- Clearing: during the sweep, a band 28% of the view height centred on the hand's screen path is
  erased from the canvas (destination-out, feathered edge), 6 incremental erase steps per swipe so
  paint visibly disappears behind the hand. Each swipe clears `1 / wipesToClear` of the band's
  opacity: Intermediate clears in one pass, Hard leaves a 50% ghost after the first, Expert 67%
  then 33% then clean. Paint outside the band stays until the next swipe, which alternates the band
  (top / bottom) so two swipes cover the frame.
- Sound: a short squeak via the existing audio graph (`sound('wipe')`), panned to the hand's side.
- Hooks: `onWipeStart(side)`, `onWipeEnd(side, coverageAfter)`.
- Touch: releasing the Fire button is the release signal; the drag-to-fire gesture counts as held
  while the pointer is down.

## 5. Performance pass

Order of work. Every step records before/after numbers from the `?perf=1` overlay at level 3 with
about 12 enemies and at level 6 with about 18, on desktop high and on the Android build (low), into
`qa/perf.md`.

1. **Hit-stop softened.** Big kill 0.12/55 ms → 0.45/40 ms; shield hit 0.35/90 ms → 0.55/60 ms;
   pulse 0.05/120 ms → 0.25/80 ms. Reduced-motion still halves the holds. (The user's "random
   slowdowns" are these holds, not frame cost.)
2. **Adaptive pixel ratio.** A 2-second rolling mean of frame time. Above 19 ms, step the renderer
   pixel ratio down one notch (1.75 → 1.5 → 1.25 → 1.0, floor 1.0); below 13 ms for 4 s, step up to
   the device cap (1.5 coarse / 1.75 fine). The post-pass targets resize with it. Exposed as
   `blueballs.state.pixelRatio`; the perf overlay shows it.
3. **Single anti-aliasing on low.** The low tier currently pays for renderer MSAA and the post
   pass's 4-sample scene target. On low, the scene target uses 0 samples; on off, the renderer's
   own MSAA is the only AA.
4. **Desktop high profiling.** Use the perf overlay plus `renderer.info` to list the top draw
   costs; only then decide on bloom/particle trims. No speculative changes in this step.
5. **Deferred build.** Hair geometry, nebulae sprites and the outer star layers are built on the
   second animation frame after init so the menu paints sooner. The first frame renders without
   them; `onInit` fires after they exist (harness unaffected).
6. **Packer minification.** `pack.py` minifies the inline script (whitespace/comment strip only,
   no renaming) for `dist/`. Source `index.html` stays readable.

Expectation set with the user: a faster first paint and steadier frame time, not a smaller
three.js.

## Error handling

- Visor canvas or texture creation failure: log once, set `visor.broken = true`, skip all visor
  work (the game plays without screen paint). Never throws into the frame loop.
- Difficulty key missing or invalid in saved data: fall back to `intermediate`.
- Pixel-ratio changes are wrapped so a failed `setSize` reverts to the previous ratio and disables
  further adaptation for the session.

## Testing

- `qa/check.js` headless gate additions:
  - For each tier: `setDifficulty`, start a run, assert the first BETA's forward speed and the first
    `spawnIn` reset equal the table values times the baseline.
  - Expert: spawn a BETA at z = −6, kill it, step 0.5 s, assert `state.visor > 0`. Step with fire
    released 0.7 s, assert `onWipeStart` fired and `state.visor` decreased; after `wipesToClear`
    swipes assert it is 0.
  - Beginner: same kill sequence, assert `state.visor` stays 0.
  - Hit-stop constants asserted directly against the new values.
  - Adaptive ratio: simulate 40 slow frames via `debug.step`, assert `state.pixelRatio` dropped.
- `qa/smoke.md` manual rows: one per tier (speed feel, HUD label, best-per-tier), wipe on mouse
  release, wipe on touch release, paint visible on FX off, reduced motion.
- `qa/perf.md`: the before/after table from section 5.

## Out of scope

Score multipliers per tier, enemy HP changes, new enemy types, a wipe key or swipe gesture,
restoring the ALPHA feed mechanic, and the touch Feed button (stashed; it depended on the feed).
