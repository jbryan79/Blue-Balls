# BLUE BALLS — Alpha vs Beta

A standalone, endless 3D first-person arcade shooter. Destroy every blue BETA to clear each level. Single balls are labeled `BETA`; blue clusters are labeled `BETAS`, and each cluster member is worth 5× normal points. Red balls are friendly `ALPHAS`; shooting one deducts 150 points. Right-click an ALPHA to **feed** it (up to five times): it grows, slows down and raises a red force field, and any BETA that touches the field is shoved sideways and knocked back along its path. A hard enough bounce throws the BETA off the lane entirely; it counts as cleared but scores nothing and does not advance the gun rank. Feeding is free, but a fed ALPHA is a bigger friendly body in your line of fire (still a 150-point hit) and fed walls count toward the ALPHA cap. Levels add targets, grow clusters, and send more ALPHAS through the lane. Enemy speed is capped so higher levels remain playable.

Every 50 BETA kills upgrades the gun: Rapid Fire, Heavy Rounds, Overdrive, Impact Core, then the maximum-rank Blue Ball Recycler at 250 kills. At max rank, the weapon launches visible blue BETA balls back at the swarm. Recycler power grows with level to keep pace with the increasing challenge. Clearing a level offers one of three stackable upgrades before the warp.

Older, tougher `HAIRY BLUE BALLS` begin appearing at Level 5. They are visibly bristled, labeled, and take multiple hits. `SPLITTERS` (Level 3+) break into three BETAs; `ZIGZAGS` (Level 4+) weave at range. There is no final level or victory screen; play continues until your shield runs out.

## Feel

- **A head on a body.** The view turns toward the reticle, every shot kicks the camera back and punches the FOV, explosions shove the view away from the blast with a springy rebound, big kills and pulses freeze time for a few frames, and the camera breathes (and pants at one shield bar). Aim stays pixel-exact: the shot ray always goes through the reticle of the camera you see.
- **Enemies as threats.** Balls that miss you fly past the side of the screen instead of vanishing (with a stereo whoosh), hesitate and lunge on the final approach, get knocked back and wobble when hit, and announce clusters, hairy balls and splitters with a chevron on the edge they will come from. Edge pointers and a glowing edge show where close enemies are when they are off screen.
- **Sound in space.** Explosions, hits and whooshes pan to where they happen; proximity ticks speed up as the nearest ball closes; at one shield bar the mix muffles and a heartbeat starts; clusters are preceded by a bass drop; kill streaks get stingers; a procedural soundtrack builds layers with the level and the enemy count, ducks on explosions, and drops to a pulse during the warp.
- **Post-process pass** (hand-written, no library): bloom, chromatic aberration on impacts, radial blur during warp, a directional red vignette on the side you were hit from, film grain.
- **Diegetic HUD.** The panels sit in perspective like a cockpit, jolt and flash on a shield hit, the combo pulses, the visor cracks one group per missing shield bar and heals on refill, and the edges glow on the side a ball approaches from. The header hides during a run so the game fills the window.
- **Near-field dust and enemy light.** Dust streaks pass the camera (and stretch in warp); the nearest ball lights the hands in its own colour.

## Toggles

In the toolbar during a run: **Sound** on/off, **Music** on/off, **Mouse look** off/on (desktop only: click the arena to lock the pointer and look with the mouse, the reticle stays centred; Escape unlocks and pauses), **FX: high / low / off** (graphics quality: `low` uses a cheaper bloom and no radial blur or grain, `off` renders directly; it defaults to `low` on touch devices and steps down automatically once per level if frames get slow). All choices save with your best score under `jab-bluefall-v1`.

`prefers-reduced-motion`: camera turn, kick, shake, breathing, hit-stop (halved), HUD jolts, visor animations, chromatic aberration, radial blur and grain are off or static; bloom, panned sound and the static vignette remain. Aim is unaffected.

## Running

Open `index.html` directly or serve this folder with a local static server (for example `python -m http.server`). The only runtime dependency is the locally bundled Three.js file in `vendor/`; the game uses no graph data, external services, application navigation, or CDN assets.

Controls: mouse + hold or touch-drag to aim and fire; right-click an ALPHA to feed it (mouse only, one feed per click, also while mouse-look is locked); WASD to dodge; arrows to aim; E to pulse; P or Escape to pause. The pulse destroys all active blue targets, including HAIRY BLUE BALLS, and never affects ALPHAS. On mobile, use the Fire, Pulse, and Pause buttons.

## QA and debugging

- `?perf=1` shows a live stats box (frame avg/worst ms, FPS, enemies, draw calls, triangles, memory, time scale, audio state).
- `?debug` (or `window.__BB_DEBUG__=true`) arms `blueballs.debug`: `spawn(type,x,y,z)`, `spawnRed(x,y,z)` (a still ALPHA when coordinates are given), `feed(i)`, `step(dt,n)` (advance the simulation synchronously), `damage(side)`, `setShield(n)`, `kill(i)`, `warp()`, `setMode(m)`, `setQuality(tier)`, `key(k,down)`, `contextLoss()`, plus `enemies`, `elapsed`, `hooks`. `targets` entries carry `deflected` and world `wx`/`wy`; `redBalls` entries carry `feeds` and `field`; `state` carries `feeds` and `deflects`; hooks `onFeed(alpha)` and `onDeflect(enemy,alpha)` fire on each feed and bounce.
- `window.blueballs` (alias `window.bluefall`) exposes `ready, state, level, quota, warp, weaponRank, weapon, spawned, perks, offers, targets, redBalls, perf, timeScale, rig, debug` and `resetPerf()`.
- `node qa/check.js` is the automated gate: syntax check, region-marker check, API shape, then a headless-Chrome smoke (`qa/harness.html`) that starts a run, fires at a target, forces a shield hit, feeds an ALPHA and bounces a BETA off it, pauses (labels hidden, settings in the panel) and resumes, and fails on any page error. `qa/smoke.md` is the manual checklist; paste `qa/console-smoke.js` into DevTools on a `?debug` page for a scripted in-browser smoke.
- The game script is organised around hooks (`on(name,fn)`, listed in the comment at the top of the script) and labelled `REGION A–G` blocks, one per feature area.
