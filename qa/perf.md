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
