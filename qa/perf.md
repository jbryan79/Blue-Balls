# BLUE BALLS performance record

Spec: `docs/superpowers/specs/2026-10-27-difficulty-paint-perf-design.md`, section 5.

## 2026-10-28, desktop, FX high

Chrome on Windows 11, 180 Hz display, devicePixelRatio 1.13. `?debug&perf=1`, Intermediate, level 1 with 12 extra BETAs spawned, shield pinned, 8 s sample.
"Before" is commit 9a172ec; "after" is this change. Both served from the same local server.

| build  | CPU avg ms | CPU worst ms | frame p50 ms | frame p95 ms | fps | pixel ratio |
|--------|-----------:|-------------:|-------------:|-------------:|----:|------------:|
| before | 0.56       | 4.4          | 5.6          | 5.7          | 180 | 1.13        |
| after  | 0.42       | 4.4          | 5.6          | 5.7          | 179 | 1.13        |

Both builds hit the display cap, so this machine cannot show a frame-rate difference. CPU time per frame is unchanged within noise.

Load, five runs each, milliseconds from iframe creation:

| build  | canvas attached | game ready (Start enabled) |
|--------|----------------:|---------------------------:|
| before | 41–101          | 41–101                     |
| after  | 39–80           | 78–121                     |

The deferred build adds two animation frames before Start enables (about 40 ms at 180 Hz). On desktop neither number is perceptible.

## 2026-10-28, desktop, stages on FX ultra

Chrome on Windows 11, NVIDIA GeForce RTX 5070 Ti, 180 Hz display, devicePixelRatio 1.13. FX ultra supersamples at pixel ratio 1.5. `?debug&perf=1`, Intermediate, each stage forced with `debug.setStage`, about 10 BETAs live.

| stage         | CPU avg ms | worst ms on first entry | fps |
|---------------|-----------:|------------------------:|----:|
| Nebula Storm  | 0.39       | 1.4                     | 180 |
| Event Horizon | 0.43       | 2.2                     | 180 |
| Molten Core   | 0.43       | 1.5                     | 180 |
| Neon Megacity | 0.41       | 2.2                     | 180 |

Every stage holds the display cap. Before the stage shaders were warmed during the menu, the first entry into a stage cost one ~330 ms frame. The sky, disk, embers and city now compile behind the menu (`compileAsync`).

## 2026-10-28, late-level Expert slowdown

Reported: after a full Expert run, the game felt like it slowed down at high levels. Measured at level 20–22, Expert, FX ultra at pixel ratio 1.5, Blue Ball Recycler, 20–28 live enemies, scripted rapid kills.

| check                     | before  | after cooldown |
|---------------------------|--------:|---------------:|
| frame p50 / p99 ms        | 5.6 / 5.7 | 5.6 / 5.7    |
| frames over 20 ms in 8 s  | 0       | 1              |
| CPU avg ms                | 0.9     | 0.9            |
| frames in hit-stop        | 52–57%  | 12%            |

Rendering never dropped below the 180 Hz cap, so the GPU was not the cause. The cause was hit-stop: every big kill (hairy, splitter, cluster member) slows game time to 0.45 for 40 ms, and at late levels big kills land every few frames, so the holds chained into half-speed play. Big-kill hit-stop now fires at most once per 0.4 s. Shield hits and pulses are unchanged. The test fired 163 big kills in 8 s, far above human pace; real play sits well under 12%.

## 2026-10-29, desktop, TRAITORS

Chrome on Windows 11, `?debug&perf=1`, FX high, devicePixelRatio 1.13, Intermediate, `debug.traitors.setLevel(17,999)`, 4 TRAITORS kept live, about 10 other enemies, shield pinned, 10 s sample, real GPU.

| load | CPU avg ms | CPU worst ms | fps | draw calls |
|------|-----------:|-------------:|----:|-----------:|
| 4 live TRAITORS | 0.69 | 7.3 | ~150 | 1 (post pass) |

The perf overlay alone read 0.47-0.58 ms avg at 150-162 fps in the stage screenshots. Meshes, rim shells, glow materials and labels are pooled (8 slots); nothing is allocated per frame. FX ultra and Android were not measured.

## 2026-10-29, headless, Blue Ball variants (SwiftShader)

**These numbers come from headless Chrome on SwiftShader, a software renderer with no GPU.** Use them only to compare the weapons with each
other, not as player frame rates. Produced by `node qa/perf-variants.js 5`: `index.html?debug&perf=1`, FX high, window 1300x760 at device
scale 1.5, Beginner, rank 5, fire held, 10 parked BETAS/hairies topped up, 4 TRAITORS spawned and topped up before every frame (children
kill them), shield pinned. The adaptive pixel ratio is first stepped to its floor (1.0) with fake slow frames, so every row runs at the same
ratio. 5 s per weapon after a 1 s warm-up. CPU = the game's own `blueballs.perf` step cost (update plus render submission), averaged over the
sample. fps = real animation frames per second (SwiftShader tops out near 10 here, whatever the weapon).

Sound on, default order:

| weapon | CPU avg ms | CPU worst ms | fps | frame gap p95 ms | TRAITORS live (min) | hives (max) |
|---|---:|---:|---:|---:|---:|---:|
| Recycler | 1.70 | 9.2 | 10.2 | 146.7 | 4 | 0 |
| Five-Spread | 1.51 | 4.4 | 10.2 | 147.1 | 3 | 0 |
| Orbiter | 1.57 | 3.7 | 9.8 | 157.4 | 3 | 0 |
| Hive Ball | 5.26 | 189.5 | 9.8 | 145.4 | 3 | 3 |
| Sweaty Balls | 1.35 | 3.4 | 9.8 | 147.5 | 4 | 0 |

Sound off (`BB_MUTE=1`):

| weapon | CPU avg ms | CPU worst ms | fps | frame gap p95 ms | TRAITORS live (min) | hives (max) |
|---|---:|---:|---:|---:|---:|---:|
| Recycler | 1.25 | 5.1 | 10.2 | 142.8 | 4 | 0 |
| Five-Spread | 1.11 | 2.1 | 10.2 | 150.2 | 3 | 0 |
| Orbiter | 1.52 | 6.1 | 9.6 | 147.1 | 2 | 0 |
| Hive Ball | 1.02 | 1.6 | 10.2 | 146.8 | 3 | 3 |
| Sweaty Balls | 1.16 | 4.4 | 10.0 | 151.0 | 4 | 0 |

Re-run after the pool resize (primary 128, seekers 320, orbiters 400, minis 128; orbiter chase life 1.0 s), sound on, default order:

| weapon | CPU avg ms | CPU worst ms | fps | frame gap p95 ms | TRAITORS live (min) | hives (max) |
|---|---:|---:|---:|---:|---:|---:|
| Recycler | 1.51 | 5.7 | 9.8 | 151.8 | 4 | 0 |
| Five-Spread | 1.52 | 6.9 | 10.2 | 146.6 | 3 | 0 |
| Orbiter | 1.63 | 3.4 | 9.6 | 156.3 | 2 | 0 |
| Hive Ball | 1.46 | 2.6 | 10.2 | 148.7 | 3 | 3 |
| Sweaty Balls | 1.33 | 6.8 | 9.6 | 154.9 | 4 | 0 |

The bigger pools cost nothing measurable. The mesh `count` follows the highest live slot, so empty capacity is never drawn or walked.

"TRAITORS live (min)" is sampled after the frame, so a TRAITOR killed by a child ball that frame shows as 3. Each frame starts with 4.

- **Steady state:** every variant costs about the same as the Recycler (1.0–1.7 ms CPU per frame) with 4 TRAITORS and, for the Hive, 3
  live hives. The pools draw 6 instanced meshes (primary, seekers, orbiters, minis, hives, rain drops) with no per-frame allocation.
- **One-off hitch on the first Hive Ball use (open):** the first few seconds of the first Hive run in a session show one long frame
  (190–255 ms). With sound on it appeared in 5 of 6 sessions, including one where the Hive ran first; it did not appear in the post-resize re-run. With sound off it appeared in 1 of 3
  sessions (`BB_MUTE=1 BB_ORDER=recycler,hive,hive`: 203 ms, then 5.5 ms). It never repeats on a second or third Hive run in the same session. The cause is not isolated. Shader warm-up is ruled out as far
  as tested: every instanced mesh is drawn once, zero-size, behind the menu. Not yet measured on a real GPU, where it may be much shorter.
- Before the pixel ratio was settled, the first two variant rows also showed 400–700 ms frames. Those were the adaptive pixel ratio stepping
  down (1.5 → 1.25 → 1.0, each step resizes the render targets), not the variants.
- Desktop FX ultra and Android FX low with Hive Balls and 4 TRAITORS were **not measured** (no real device in this task). `qa/smoke.md`
  item 33 covers it.

## Not yet measured

- Android build (FX low) at level 3 and level 6, plus level 17 to confirm the palette-only stage costs nothing. Read `blueballs.perf` through `chrome://inspect` on the phone, or use `?perf=1`.
- The adaptive pixel ratio only acts when frames are slow, so its effect shows on the phone, not here. The perf overlay's `px` value shows the current ratio.
- Perf step 4 (desktop high profiling) found nothing worth trimming at 0.4–0.6 ms CPU per frame, so no speculative changes were made.

## What changed

1. Hit-stop softened: big kill 0.45 for 40 ms, shield hit 0.55 for 60 ms, pulse 0.25 for 80 ms. These holds were the "random slowdowns".
2. Adaptive pixel ratio: 2 s mean above 19 ms steps down one notch, below 13 ms for 4 s steps up, floor 1.0.
3. FX low renders the scene target without multisampling.
5. Hair, outer stars and nebulae build on the second animation frame.
6. `pack.py` strips comment lines and indentation from the game script in `dist/`.

## 2026-11-19: ten-stage campaign

See [campaign-review.md](campaign-review.md) for scope and caveats. `campaign-perf.json` is a complete 40-level FX-ultra real-GPU run with sound running, before final Expert armour tuning: p99 under 8 ms, sampled rolling CPU maximum 1.02 ms. `campaign-perf-release.json` is the follow-up with final Expert mechanics; focus interruptions must be checked before quoting FPS. `node qa/play-campaign.cjs` reproduces the visible run; `BB_PIN=1` holds shields for rendering/progression testing and must never be used as difficulty evidence.


Final measurement: Final Expert mechanics, real GPU, FX ultra, sound running @0.27: sampled 40 levels through 40; max level p99 8.2 ms; max reported rolling CPU average 0.97 ms; 0 page errors. A focus interruption invalidates this as an uninterrupted difficulty/performance certification. The run was manually ended at level 40 after its timing samples were collected; it does not prove a victory. The functional gate separately proves victory and payout. No full-campaign FPS guarantee is claimed.
