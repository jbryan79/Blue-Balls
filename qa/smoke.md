# BLUE BALLS smoke test (run after every merge, about 3 minutes)

## Automated gate
`node qa/check.js` runs the syntax check, region-marker check, API-shape check and a headless Chrome gameplay smoke (`qa/harness.html`). It must print no `FAIL`. `node qa/check.js --no-browser` runs only the static checks. Set `CHROME=<path>` if Chrome is not found.

## Console script
Open `index.html?debug` (add `&perf=1` for the overlay), open DevTools, paste `qa/console-smoke.js` and press Enter. It starts a run, fires at every on-screen target, forces a shield hit, checks the frame budget, pauses, and prints `PASS`/`FAIL` lines plus a summary.

## Manual checklist
- [ ] 1. Open `index.html` via `file://` and via a static server (`python -m http.server 8765`); both work.
- [ ] 2. Console: zero errors.
- [ ] 3. Start run: header hides, reticle aims exactly. Click a ball in the top-left quarter and confirm `blueballs.state.hits` increments.
- [ ] 4. Kill 10 balls: directional shake, hit-stop on big ones, audible panning.
- [ ] 5. Shield hit (`blueballs.debug.damage()`): HUD jolts, red vignette on the correct side, visor crack. Heartbeat only at 1 bar or fewer.
- [ ] 6. Dodge a ball: it passes beside you with a whoosh; "targets left" unaffected; level completes.
- [ ] 7. Clear a level: upgrade screen, warp with radial blur and FOV; music drops to L0, riser plays.
- [ ] 8. Pause/resume, Sound off/on, Music off/on, FX tier cycle, reduced-motion emulation (DevTools, Rendering): camera steady, aim exact.
- [ ] 9. `?perf=1`: record avg ms at level 3 with about 12 enemies.
- [ ] 10. Right-click an ALPHA three times: no context menu, label reads `ALPHA · FED ×3`, body and red wire shell grow, it slows. A BETA that reaches the shell bounces sideways (spark, thud) and a hard bounce reads "Deflected off the lane" with no score. Left-click the fed ALPHA: −150 and gone. Pause with a fed ALPHA on screen: no labels over the panel.

## Debug API (needs `?debug` or `window.__BB_DEBUG__=true`)
`blueballs.debug`: `spawn(type,x,y,z)`, `spawnRed(x,y,z)`, `feed(i)`, `step(dt,n)`, `damage(side)`, `setShield(n)`, `kill(i)`, `warp()`, `setMode(m)`, `setQuality(tier)`, `key(k,down)`, `contextLoss()`, plus read-only `enemies`, `elapsed`, `hooks`.
