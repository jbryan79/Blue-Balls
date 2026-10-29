# BLUE BALLS — Immersion & Intensity Overhaul: orchestration report

Result: all nine immersion items from `immersion-prompt.md` are implemented, reviewed, merged and verified on `main` (`b8818ff`), also labelled `immersion/all`. Baseline is tagged `pre-immersion` (`bda4689`); the seams commit is labelled `immersion/seams`. Nothing was pushed.

## What was built
- **Phase 0 seams (orchestrator):** hook bus (`on`/`emit`, fault-isolated), camera `rig`, hit-stop `timeScale`, `perf` counters, `render` indirection, `setMode`, pan-aware `sound(kind,arg,pan)` with `panned`/`panOf`, `e.resolved` guards, REGION A–G blocks, public API additions (`perf`, `resetPerf`, `timeScale`, `rig`, `debug`), and an automated gate `node qa/check.js` (syntax, region markers, API shape, headless-Chrome gameplay smoke via `qa/harness.html`).
- **A Camera rig:** head coupling to the reticle (applied before the raycast, aim exact), shot kick + FOV punch, 2-D spring directional shake, hit-stop, breathing; reduced motion disables all of it.
- **B Enemies as threats:** pass-bys (missed balls coast past, untargetable, uncounted), hesitate-and-lunge easing with arrival time unchanged (12 before/after timings within one frame), capped knockback + wobble (the one sanctioned balance exception), spawn telegraph chevrons via `onSpawnSoon`, pooled edge pointers and `--threat-*` CSS variables, `onLunge`.
- **C Audio:** pass-by whoosh, proximity ticks, danger low-pass + heartbeat at one shield bar, telegraph bass drop, lunge roars, kill-streak stingers, four-layer procedural music with sidechain ducking, Music toggle persisted.
- **D Presentation:** header hidden during runs, FOV 76, 260 near-field dust streaks, enemy point light on the hands, optional pointer-lock mouse-look (persisted, hidden on touch).
- **E Post-process:** hand-written bloom, chromatic aberration, radial warp blur, directional damage vignette, grain; FX high/low/off with auto-degrade; robust fallback to direct rendering.
- **F Diegetic HUD:** perspective panels with bevel/scanlines, damage jolt and flicker, combo pulse, score glow, cracked-visor SVG per missing shield bar, threat edge vignette; reduced-motion static.
- **G QA:** `?perf=1` overlay, `blueballs.debug` API (`?debug`), `qa/smoke.md`, `qa/console-smoke.js`.
- Docs: README rewritten (feel features, toggles, reduced motion, tiers, QA); hook/REGION comment block at the top of the script.

## Deviations from the spec (decided, recorded)
- The harness caps a plan at five tasks, so seven workstreams ran as five: G+F, A+D, B, C, E. Merge order G+F, A+D, B, C, E (spec order G, A, B, C, D, F, E).
- Integration happened on `main` (the harness fast-forwards into main) rather than on `immersion/*` branches; `immersion/seams` and `immersion/all` are labels on the same commits. `main` was never pushed and `pre-immersion` allows a one-command rollback.
- `*.patch` was added to `.gitignore` so `blue-balls-upgrades.patch` stays untracked and untouched.
- Worker decisions worth knowing: E stores the scene target sRGB-encoded via `isXRRenderTarget` (spec's linear path over-exposed by 54%; measured +6% centre / −2% full frame instead); B's lunge blend window is [0.8, 0.9]; C ducks relative to the music base level; auto-degrade tier changes are not persisted.

## Verification
Every merge: rebase onto main, `node qa/check.js` green, fast-forward, fresh reviewer verdict `pass` (C, G+F, A+D with sonnet; B, E with opus), worker record present.

Integrated build, verified by the orchestrator:
- `node qa/check.js` passes normal, with `--force-prefers-reduced-motion`, and at a 390×844 window: first aimed shot hits, forced shield hit drops exactly one bar, pause/resume, sound toggle, zero page errors.
- Real Chrome (served over http): camera turns toward the reticle (yaw −0.088 / pitch 0.052 at the top-right corner) and the far-corner shot hits on the first try; FOV punch on fire; header hidden in-run and back on pause; perf overlay live; `debug.damage()` → shield −1, HUD jolt class, hit-stop (timeScale 0.35), visor cracks 1:1 with missing bars (3→3, 4→4); `--threat-left/right` populated by B and rendered by F; upgrade screen → pick → warp with full radial streaking (screenshot); pass-by: a strafed-past ball resolved behind the camera (z 3.3), label hidden, shield untouched, dropped from "targets left", unscored, then removed; coasting balls now cleared at game over; FX tier cycle high→low→off→high with the DOM vignette returning on off; toolbar: Pulse, Sound, Music, Mouse look, FX, Pause.
- Headless gate on the full build: the post pass runs (draw calls 1) without falling back.

Perf (frame cost, `blueballs.perf.avgMs`, 15 live enemies, level 1, desktop, automation tab):

| tier | avg ms | worst ms |
|---|---|---|
| off | 0.76 | 1.8 |
| low | 0.85 | 2.4 |
| high | 0.99 | 2.4 |

Budget: high ≤ baseline + 3.0 ms, low ≤ baseline + 1.5 ms: met. E's own synchronous render timing at 1920×1079: off 1.13 / low 1.50 / high 1.57 ms. No level-3 baseline was recorded on the Phase 0 build (the automation tab throttles rAF, so only per-frame cost is meaningful; those costs above are the integrated figures).

## Not verified
- Audio by ear (panning, whoosh, heartbeat, music levels): checked structurally only; in the automation tab the AudioContext stays suspended because the start click is synthetic.
- Real touch input on a phone and the Pixel/iPhone emulation matrix (a 390×844 window passes the gate; F's tilted bottom HUD hit area under touch unverified).
- 2560×1440, mid-run resize by hand, tab-away audio silence, the 10-minute soak (memory/DOM stability), `debug.contextLoss()` on the final build (E tested `WEBGL_lose_context` on its branch).
- Reduced-motion visuals by eye (aim and error-free run are gate-verified; A's worker verified yaw/pitch/offset 0 headless).
- Mouse-look pointer lock live (needs a real user gesture).

## Open items / follow-ups
- E's colour-space trick relies on three's `isXRRenderTarget` internals; re-check on any Three.js upgrade. Some scene shader emits NaN texels (sanitised in the bloom chain; source not found).
- Stingers repeat on every kill while combo sits at the cap of 5 (rate-limited to one per .4 s). Telegraph lead time shrinks to the spawn interval at high levels; the first spawn of each level is never telegraphed.
- After resuming from pause, mouse-look needs one click to relock; the locking click also fires a shot.
- Six toolbar buttons: narrow-screen layout unchecked.
- `qa/check.js` headless Chrome occasionally times out at 120 s on first launch; a rerun passes.
- Worktree folders remain under `.claude/worktrees/` (gitignored; `git worktree remove` reports "Invalid argument" on Windows but unregisters them). Safe to delete. A `python -m http.server 8765` started for verification may still be running in the background.

## Wall clock (local)
Preflight + Phase 0 seams + gate: ~30 min. Workers (5 in parallel): 18:42 → 19:20. Reviews, merges, integration QA, red-team fixes, docs: ~45 min.
