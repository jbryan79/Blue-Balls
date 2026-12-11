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
- [ ] 8. Pause/resume, pause then Exit run (the menu reads "Run ended", the score counts toward the best, Play again works), Sound off/on, Music off/on, FX tier cycle, reduced-motion emulation (DevTools, Rendering): camera steady, aim exact.
- [ ] 9. `?perf=1`: record avg ms at level 3 with about 12 enemies in `qa/perf.md`.
- [ ] 10. Beginner: balls visibly slower, HUD reads `Level 1 · Beginner`, no paint ever reaches the visor.
- [ ] 11. Intermediate: plays like the old game; occasional small paint on the visor from close kills.
- [ ] 12. Hard: faster, more paint, medium blotches, two swipes per half to clean.
- [ ] 13. Expert: fastest, large blotches on most close kills, three slower swipes per half.
- [ ] 14. Best score is per tier: set a score on Hard, switch to Beginner, the HUD best changes.
- [ ] 15. Mouse: release fire, the hand that did not fire last wipes within half a second; firing again snaps it back.
- [ ] 16. Touch: release the Fire button, the wipe runs; a drag-to-fire counts as held until the finger lifts.
- [ ] 17. FX off: paint still shows and wipes.
- [ ] 18. Reduced motion: paint and wipe still work; the hand moves but the camera stays steady.
- [ ] 19. Stages: in `?debug` call `blueballs.debug.warp()` until level 5. The tunnel crossfades to Nebula Storm during the warp and the banner reads `Level 5 · Nebula Storm`.
- [ ] 20. `blueballs.debug.setStage(0..4)` on FX high: the sky, black hole, embers and city each appear. BETAS and ALPHAS stay easy to spot, including against the Molten Core walls and the Megacity sun.
- [ ] 21. FX low/off and touch: stages change colour only (no sky, hole, embers or city); the frame rate is unchanged.
- [ ] 22. FX ultra (desktop GPU): the button offers ultra, `?perf=1` shows px above 1 (supersampling), and auto-degrade steps ultra down to high. A new run fades back to Deep Space.
- [ ] 23. Keyboard-only store run: on the start menu Tab to **Store** and press Enter. Focus lands on the Store title; Tab reaches Back, the four tabs (only the selected one is a stop; Left/Right/Home/End switch tabs), then each item's Buy, Pin as goal and (Blue Balls) Equip buttons. Tab from the last control wraps to Back, Shift+Tab from the title wraps to the end. Buy a tier you can afford with Enter: the status line says what was bought and focus stays on a live button. A button for something you cannot afford is dimmed and Enter explains how much is missing. Escape closes the Store and focus returns to the Store button. Repeat for **Vault** (type an amount, Deposit, Withdraw; the quick buttons).
- [ ] 24. Touch store run (390x844, DevTools device mode or a phone): the Wallet row, Store and Vault buttons wrap neatly on the start menu; the four tabs fit on one row; items stack in one column and scroll; every button is easy to hit; the number box opens the numeric keypad; Back returns to the menu. Store and Vault are not on the pause menu.
- [ ] 25. Results line: play an Expert run, pop a few balls, then Exit run. The results end with `N balls → M Blue Bucks (Expert ×1.5)`. Reach level 3 with something in the Vault and the line adds ` · Vault interest +K`. Quit a run that stayed on level 1 or 2: no interest part. The Wallet on the menu matches.
- [ ] 26. TRAITORS readability, every stage: in `?debug` call `blueballs.debug.traitors.setLevel(9)`, then for each `debug.setStage(0..4)` spawn `debug.spawn('TRAITOR')` and a BETA and an ALPHA. The TRAITOR keeps a lime `TRAITORS` label and a pulsing blue rim; the ALPHA stays plain red with a red label; BETAS stay clearly blue. Wait it out: 1 s of red/blue flashing (2 per second), an audio cue, then a blue attacker. Shooting it red or flashing never shows the -150 notice.
- [ ] 27. TRAITORS under reduced motion (DevTools Rendering, emulate prefers-reduced-motion): the warn second is a steady red-to-blue fade, no flashing; the rim stops pulsing.
- [ ] 28. Variants setup: in `?debug` call `blueballs.debug.setOwned({fivespread:1,orbiter:1,hive:1,sweaty:1})`, equip one in the Store's Blue Balls tab, start a run, then `blueballs.debug.setRank(5)`. The HUD reads `Weapon MAX · <variant name>`. Every variant ball is bright blue with a cyan glow; none can be mistaken for an ALPHA. Repeat 29–32 on Deep Space and on Molten Core (`debug.setStage(3)`).
- [ ] 29. Five-Spread: each shot throws five balls in a flat fan; the outer four visibly bend toward nearby BETAS. Shooting just beside an ALPHA never shows the -150 notice unless the aimed ball itself hits it.
- [ ] 30. Orbiter: a bigger ball with three small balls circling it; on impact the three break off and chase other enemies. With no enemy within reach they vanish with the ball.
- [ ] 31. Hive Ball: the ball stops where it lands, pulses, and streams tiny balls at enemies around it, then pops with a small blue burst. Hold fire on a crowd: never more than three hives on screen.
- [ ] 32. Sweaty Balls: two balls side by side; where they land a short column of falling blue drops sizzles every enemy under it (and TRAITORS). Land rain on an ALPHA (`blueballs.debug.variants.spawnAlpha(0,2.8,-34,1)` next to a BETA at `debug.spawn('beta',0,0,-34)`): it glows brighter, wobbles (not under reduced motion) and drifts faster, stays red with its ALPHA label, and no -150 notice appears.
- [ ] 33. Variants perf: `?perf=1`, FX high (and ultra on a desktop GPU), level 9+ with 4 TRAITORS live, hold fire with Hive Ball for 10 s: the overlay holds the display rate and the FX tier does not auto-degrade. Repeat with each variant and on FX low (Android). Record the numbers in `qa/perf.md`.

## Debug API (needs `?debug` or `window.__BB_DEBUG__=true`)
`blueballs.debug`: `spawn(type,x,y,z)`, `damage(side)`, `setShield(n)`, `kill(i)`, `warp()`, `setMode(m)`, `setQuality(tier)`, `setStage(i)`, `key(k,down)`, `contextLoss()`, `tick(seconds,count,draw)`, `step(ms,count)`, `hook(name,fn)`, `traitors.plan(level)`, `traitors.setLevel(n,quota)`, `traitors.state`, `grant(n)`, `setRank(r)`, `setOwned(o)`, `loadBank(raw)`, `weaponStats()`, `setBank(raw)` (replace the whole bank, `null` for the empty default), `buy(id,tier)`, `equip(id)`, `pin(id)`, `vault(dir,amount)` (these return a reason string or `{ok,...}`), plus read-only `enemies`, `elapsed`, `hooks`, `hopper`; `killValue(e)` prices a kill. Variants: `variants.state`, `variants.arena()`, `variants.spawnAlpha(x,y,z,vx)`, `variants.alphas`. `node qa/perf-variants.js [seconds]` prints the headless per-variant frame table. `spawn(type,x,y,z,{custom,uncounted})` flags a test ball.
`blueballs.setDifficulty(key)` works only between runs; `blueballs.difficulty`, `blueballs.difficulties`, `blueballs.state.visor` and `blueballs.state.pixelRatio`, `blueballs.stage`, `blueballs.fxTier` and `blueballs.bank` (a copy of the saved Blue Bucks bank) are read-only.

## 2026-12-10: visual pass (manual checks)

The gate covers the ring lights, ball rims, hand and gun materials, muzzle flash, hit marker, shield break, upgrade banner (desktop and phone), background contrast and GPU memory. These need eyes, and a real GPU: the gate and the perf numbers run on software rendering.

- [ ] V1. Menu, then Play: Deep Space looks like the menu art (dark navy, cobalt and cyan ring lights, light spilling on the wall and floor). Step through all ten stages (`npm run drive -- "start beginner" "eval window.vpStage=3" "script qa/drive/vp-stage.js" "shot stage3"`): each keeps its own colours and the balls and red shots stay easy to see.
- [ ] V2. Balls: glossy, with a thin glowing rim at near, mid and far range. STINKY (green), SHITTY (brown), SWOLLEN (pink) and BROWN (tan) are told apart at a glance. Shoot a big ball until it is painted: the rim stays.
- [ ] V3. Hands and guns at each weapon rank and the laser: shaded, with a glowing edge; on FX high they mirror the tunnel lights, on FX low and off they do not. Fire: the flash vents sideways, never covers the reticle, and is smaller with Flashes: Reduced.
- [ ] V4. Feedback: hits blink the ticks around the reticle (gold on a kill); a lost shield bar cracks and the screen edge pulses red; "Shield held" blinks the bars blue; an upgrade shows the banner top right (phone: one line under the middle, clear of every button and the tip card). With Flashes: Reduced none of these animate.
- [ ] V5. Real GPU and a real phone: frame rate at FX high (desktop) and FX low (phone) is no worse than before the visual pass, and FX does not auto-degrade sooner. `npm run drive -- --gpu --headed "start hard" "eval window.vpTier='high'" "script qa/drive/vp-perf.js"` prints draw calls, triangles and frame time.
- [ ] V6. The README screenshots in `docs/media/` predate this pass and need retaking.

Debug helpers added: `measure(on)`, `clearField(on)`, `samplePixels(fx,fy,frac)`, `rankUp()`, `lookOf(i)`, `gearLook()`, and read-only `frameInfo`, `tunnelLook`, `muzzle`, `feedbackNow`. Driver scripts: `qa/drive/vp-stage.js`, `vp-perf.js`, `vp-contrast.js`.

## 2026-11-22: gameplay polish milestone (manual checks)

Sound, Music, FX and Mouse look are now in the settings list (pause menu, or Settings on the start menu), not in the toolbar: use them there for item 8. `npm run check`, `npm run check:reduced` and `npm run check:phone` run the gate; `npm run drive -- ...` is the real-time driver.

- [ ] P1. Fresh profile without `?debug`: Play starts the training. Do all five steps; then again and press Skip; then again, pause and Exit run. Nothing is scored or paid, and level 1 starts clean.
- [ ] P2. Crowded fight (`npm run drive -- "start hard" "script qa/drive/late.js" "wait 4500" "fire 1200" "shot late"`): hold fire through several chain kills. The view never goes white or yellow for longer than a flash; the nearest balls keep their rings.
- [ ] P3. Let a ball come at you: its ring turns red, then green as you step aside, and it misses. Stand still: red, and it hits.
- [ ] P4. RPG: a huge blast, a flash that is gone at once, then an empty field for about a second and a half. Flashes: Reduced makes the flash soft.
- [ ] P5. Effects Low at FX high, and Effects Full at FX off: blasts change size, the graphics tier does not.
- [ ] P6. Phone (real device or 390×844 device mode): Fire, RPG and Gun under one thumb, the dodge pad under the other, Pause top corner; nothing overlaps at 320×568, 360×640, 390×844 and 412×915. Hold the pad and Fire and drag a finger on the game, all at once. Fire side: Left mirrors it.
- [ ] P7. Phone: pull down the notification shade or switch apps mid-fire, come back: paused, and nothing fires or moves by itself after Resume.
- [ ] P8. Phone: win (`script qa/drive/win.js`), tap the name box: it stays above the keyboard; type, Save, scroll the list.
- [ ] P9. Roles: shave a HAIRY ball (bristles fly off, "BARE BLUE BALL"); pop a SPLITTER far and close; pop a STINKY ball outside its dashed ring ("CLEAN POP"); crit a SWOLLEN ball on the white ring; hit the gold seam of a BROWN pair ("SEAM SHOT"), pop one, step to its side.
- [ ] P10. God mode (seven title taps): the HUD says GOD MODE, not ranked; a win goes to "God mode wins"; the real best is unchanged; seven more taps restore the purchases.
- [ ] Q1. Bosses: play to level 5 (or `script qa/drive/boss.js`). The sub-boss arrives when the level is empty, with its name, health bar and rule card, and nothing overlaps on a phone. Stand still through a charge (one shield bar, red ring), then cross over (green ring, "Dodged"). Shoot it while its eyes are red ("CRITICAL"). Fire an RPG: the bar drops by a third and the boss lives. Beat it: shield +1 and the upgrade screen.
- [ ] Q3. Music (needs ears): Sound and Music on, play two minutes. A steady 138 bpm trance track: kick, offbeat bass, plucked arpeggio with echo; after about 28 s the drums drop out for pad and piano, a riser, then the full drop. The upgrade screen and the warp play the soft part. Kills stay audible, nothing clicks or distorts, and Music off / pause silence it at once. Check on a phone speaker too.
- [ ] Q2. Level 10 (`eval window.bossLevel=10` first): the crowned boss gets angry at half health (red bar) and charges twice. On a phone, check the charge can be dodged with the pad on every difficulty and that the fight length feels right.
- [ ] R1. Pit Stop: clear level 4 and pick an upgrade. The Pit Stop opens with four cards, your run's Bucks and Reroll. Buy one: the Bucks drop by its price and the card says Bought. Continue warps to level 5. End the run: the results line says "Pit Stop −N" and the Wallet grew by that much less. On a phone the cards stack in one column, Continue is reachable, and no key hints show.

## 2026-11-19: campaign update

The 40-level, ten-stage campaign, red projectiles, pairs, huge balls, easier upgrades and White House line drawing are implemented. The final expanded gate and reduced-motion gate are captured in latest-check.log / latest-reduced-check.log. Full procedure, automated balance results, known threshold deviations and physical-device limits: [campaign-review.md](campaign-review.md). The desktop/phone-size finale and packed build were visually inspected. The APK is rebuilt, but not played on a physical phone.
