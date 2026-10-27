# ws-gf-qa-hud work record

Files changed: `index.html` (REGION G/F, CSS G/F, HTML G/F only), `qa/smoke.md`, `qa/console-smoke.js`, this file.

## Workstream: G — perf overlay, debug API, QA scripts
Status: done
Edits outside my region: none
Verified in browser (Chrome via devtools MCP, `http://127.0.0.1:8791/index.html?debug&perf=1`): overlay shows live stats (`avg 0.41 ms worst 1.4 ms 180 fps / enemies 8 calls 72 tris 33730 / geo 21 tex 2 ts 1.00 audio running`); `debug.damage()` x2 dropped shield 5 -> 3; `debug.hooks` lists listener counts; `node qa/check.js` all PASS including "debug: damage() dropped shield 5 -> 4".
Not verified: `qa/console-smoke.js` was not pasted into a real browser (logic reviewed only); `spawn/kill/warp/setMode/setQuality/key/contextLoss` not exercised by hand.
Perf: overlay costs one counter add per frame; string building only 4x/s. Dev machine avg 0.41 ms/frame (hardware GPU, level 1, 8 enemies). No level-3 baseline taken.
Decisions: `damage()`/`setMode`/`warp` are no-ops outside `playing` (and `warp` during an active warp), so shield can't drop in menus; `setMode('playing')` resumes from paused, else starts; `setMode('upgrade')` calls `offerUpgrades()`. Overlay worst-ms is scanned from `perf.last` since the previous refresh (all-time worst stays in `perf.worst`). Overlay sits at `top:132px` under the HUD.
Known issues / follow-ups: console-smoke fires via space keydown/keyup on `#scene` (bubbles to the game's window listener) because synthetic pointerdown throws on setPointerCapture.

## Workstream: F — diegetic HUD, visor, threat vignette
Status: done
Edits outside my region: none
Verified in browser: score/wave panels tilt with bevel and scanlines; 2 missing shield bars -> 2 crack groups visible (computed opacity 1,1,0,0) and drawn on screen; glass sheen visible top-left; `--threat-left=1` -> left threat div opacity 0.55 with visible glow; hooks registered (onDamage/onKill/onMode/postUpdate/postRender). `node qa/check.js` passes.
Not verified: 390x844 touch emulation (Fire button hit area under the 2deg tilt); reduced-motion emulation; crack stroke look with `vector-effect:non-scaling-stroke` + `pathLength` (computed dasharray reads `1px`; lines look solid in the screenshot but may dash in other browsers); heal fade on refill; combo pulse, score glow and jolt animations not observed live.
Perf: no per-frame DOM writes; postRender does three number compares. Each kill forces one reflow (`offsetWidth`).
Known issues / follow-ups: `.bottom-hud` jolt keyframes repeat the tilt via `--tilt` (6deg desktop, 2deg at 768px and below); `#combo` is now `inline-block`. If non-scaling-stroke dashes misbehave, drop `vector-effect` from the crack paths. Threat vignette depends on B writing `--threat-*` on `#arena`. Port 8765 was already in use by another server, so I verified on 8791.
