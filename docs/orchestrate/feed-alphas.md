# Feed the ALPHAS: right-click force fields, plus the pause-screen fix

Done by the orchestrator pane in one task (single file, intertwined logic). Model route for the piece: `sonnet` would have been the recommendation for a delegated worker (implementation in a dense single-file game; medium-high confidence), `opus` as the fallback; the work ran here on Fable.

## What changed

- **Pause screen** (finished the uncommitted work): enemy and ALPHA labels are hidden the moment the run pauses (the label pass does not run while paused, so they used to stay on top of the panel), and the Sound / Music / Mouse look / FX toggles move into a "Settings" row inside the pause panel and back into the toolbar on resume or game over.
- **Right-click feeds an ALPHA** (`feed`, `feedRedBall`): raycast from the reticle against the ALPHA bodies (generous radius), one feed per click, 0.22 s cooldown, works while mouse-look is locked (aim is the screen centre). Each feed: body `size = min(3.4, size*1.2+.1)`, field radius `.5 + feeds*.45`, drift `vz *= .72` (min .9) and `vx *= .7`, label `ALPHA · FED ×n`, red burst, "feed" sound, `onFeed` hook. Cap five feeds ("ALPHA is full"). The glow sprite is rescaled so it grows linearly with the body instead of with its square. The force field is a shared additive sphere plus a wire shell that follows the body and pulses on contact.
- **BETAS bounce off fed ALPHAS** (`deflectEnemy`, enemy loop): contact when `|enemy - alpha| < size + field + radius`. The enemy is shoved out along the lateral normal, gets a lateral impulse `4 + feeds*3` (drag 1.4/s; the offset it builds never returns), is knocked back along its path (`e.s -= 1.5 + feeds*.8`), wobbles, sparks and thuds (`onDeflect`). A head-on contact picks a stable per-enemy sideways direction. A deflected enemy whose lateral distance from the camera axis passes 24 units while still moving outward is resolved as a pass ("Deflected off the lane", `state.deflects++`, `onPass` fires so the whoosh plays): cleared but unscored, no gun progress.
- **Left-click on a fed ALPHA** is unchanged: −150, penalty counter, ball removed. The bigger body is the risk.
- Results line adds "n deflected by ALPHAS". Context menu suppressed on the arena during a run. Menu text, instructions, aria-label, bottom HUD, README, smoke checklist and the zip note describe the mechanic.
- Public API: `targets[].deflected`, `targets[].wx/wy`, `redBalls[].feeds/field/label`, `state.feeds/deflects`, `debug.feed(i)`, `debug.spawnRed(x,y,z)`, `debug.step(dt,n)` (synchronous simulation steps), hooks `onFeed`, `onDeflect`.
- Gate: `qa/harness.html` now feeds a still ALPHA twice, sends a BETA into it and requires a deflection. Under the headless virtual-time budget requestAnimationFrame barely fires (0 frames in 150 polls), so the test advances the simulation with `debug.step` instead of waiting on the clock. It also checks labels hidden and settings moved on pause, restored on resume.

## Verified

- `node qa/check.js`: all PASS (run output in report.md).
- Real Chrome (http://127.0.0.1:8765, `?debug&perf=1`): a BETA aimed at a fed ALPHA moved from x 0.26 to 2.52 on contact; a real right-click on the ALPHA fed it to ×3 with no context menu; pause screen showed no labels and the four toggles in the panel; left-click on a fed ALPHA produced "FRIENDLY FIRE · −150 points" and removed it; soak with 7 fully fed walls and up to 51 live enemies: 0.78 ms avg / 5.5 ms worst per frame, 5 balls bouncing at once, 1 thrown off the lane, shield untouched; console clean (the one exception seen came from a synthetic pointer event in the test, not the game).

## Not verified

Touch devices (no right-click; feeding is mouse-only and documented as such), audio by ear, the fed-wall look at level 10+ speeds.
