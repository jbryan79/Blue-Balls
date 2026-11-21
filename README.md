# BLUE BALLS

A standalone 3D first-person arcade shooter with **40 levels across ten stages**. Destroy the blue balls coming at you in matching pairs. Nothing red comes at you any more: the old red ALPHAS (and their −150 friendly-fire penalty) and the red TRAITORS are gone. Clear level 40 at the White House to win: fireworks go off, your score and difficulty are shown in big type, you can put your name in the **Hall of Fame**, and you earn a difficulty-scaled 500 Blue Bucks bonus and the difficulty's completion mark.

**Guns.** You start with **finger guns**. Every **25 kills** upgrades them: Dual Machine Guns (a gun in each fist, firing alternately), Heavy, Overdrive and Impact Machine Guns, then the Red Ball Recycler at 125 kills. Machine guns fire travelling red balls that burst on impact: every ball within the splash radius (1.95 units at rank 1, growing 0.35 per rank) takes 40% of the hit. From rank 2 the **laser** unlocks: press **Q** (or the Guns/Laser button) to switch. The laser fires 1.7x slower at 80% power but hits every ball on the line at once. **E fires an RPG** (it replaced the pulse): a huge rocket flies to the ball under the reticle and its blast wipes out every ball in play, at the old pulse value, with a white-out flash. The machine guns are large belt-fed guns (stock, ventilated barrel jacket, carry handle, ammo box, bipod), one in each fist. Fast Promotion lowers the rank threshold to 22, then 20 kills. Shots track a live target and apply damage on arrival. Clearing a level offers a perk with a before/after comparison.

Older, tougher `HAIRY BLUE BALLS` begin appearing at Level 5. They are visibly bristled, labeled, and take multiple hits. `SPLITTERS` (Level 3+) break into three BETAs; `BIG BLUE BALLS` (Level 6+) fly slower and take many hits. The new family: `STINKY BALLS` (level 4+) trail green fumes and, popped within about 38 units, leave a green cloud and a green haze over the view for about 3 s. `SHITTY BALLS` (level 7+) are smeared brown; popped within 45 units they splatter brown on the visor on every difficulty, and the idle hand wipes it off like paint. `SWOLLEN BALLS` (level 11+) throb like a heartbeat and swell up to 55% bigger (hitbox included) as they come; the nearest one's heartbeat is audible inside 60 units. `BROWN BALLS` (level 16+) are the biggest balls in the game (radius 5.6, 10+ HP, 1,000 points), wrinkled and brown, and always arrive as a side-by-side pair that straddles you. When the newcomers would crowd out plain BETAS, all special odds are scaled down so they never exceed 80% of rolls.

**Aiming.** The reticle is a white ring, ticks and centre dot traced in black, so it reads on any colour and in any crowd. It turns red and tightens when a ball is under it (the shot will connect) and flashes gold on a hit; name tags near it fade out of the way.

**Hall of Fame.** Campaign wins only: the best 10 by score, each with name (up to 16 characters, shown as plain text), score, difficulty and date. It is saved in the same local save, so it lives on this device only. One entry per win; the top 5 also show on the start menu.

## Difficulty and paint

Pick **Beginner, Intermediate, Hard or Expert** on the start screen. Harder tiers send faster balls, more often, with a bigger swarm cap. Each tier keeps its own best score and completion mark. Hard adds increasing armour throughout the campaign; Intermediate adds armour after level 20. Expert is faster from level 1, adds increasing armour to the ordinary blue enemies, and keeps growing through level 40, with up to 34 live enemies; automatic shield refills stop after level 5 and free RPG rockets arrive only every third level. Practice dodging and save RPG rockets for dangerous pairs.

BETA balls are full of white paint. Hits splash it, damaged balls turn blotchy, and kills burst into larger blue and white fragments. When you kill a ball close to you, paint can hit your visor and hide what is behind it. Beginner never gets paint on the visor. Expert gets the most, in the biggest blotches. When you stop firing, your free hand wipes the visor one half at a time. Hard needs two passes per half and Expert three.

## Easier upgrades

Store prices have been approximately halved. Trigger Tuning costs 75 / 200 / 450 and adds 10% fire rate per tier; Shield Plating costs 150 / 450 / 1,000 and adds a permanent starting/max shield bar. Hair Trigger perks improve fire rate by 20% per pick, Wide Bore adds 25% hit area, and Seeker Tips gives 20%. Cards show current and next values. Shield segments sit in the view on all graphics tiers; bonus bars are gold, empty bars dim. Existing owned items, money and scores stay saved.

## Store and Vault

Every ball you pop drops **Blue Bucks** into a run hopper. When the run ends (game over or Exit run) the hopper is traded in for the **Wallet**, and your gun upgrades stay with you for good.

- **Earning:** BETA 1, big blue ball 6, hairy 5, splitter shard 1 (a splitter itself pays like a BETA; the new family pays like a BETA). An RPG blast kill pays half; a kill by a rank-5 recycled red ball or a variant's child ball pays +50%. Each cleared level adds 5 × the level.
- **Trade-in:** the hopper is rounded down, then multiplied by the difficulty (Beginner ×0.75, Intermediate ×1, Hard ×1.25, Expert ×1.5) and rounded down again. The results screen shows it, for example `142 balls → 213 Blue Bucks (Expert ×1.5) · Vault interest +40`.
- **Vault:** deposit or withdraw any whole amount between runs (quick buttons for 100, half and all, plus a number box). After a run that reaches level 3 or higher, the Vault earns 5% interest, rounded down and capped at 500. Pin an item in the Store as your goal and the Vault shows a progress bar of (Wallet + Vault) toward its next tier.
- **Store:** four tabs. Guns: Trigger Tuning I–III, Fast Promotion I–II. Rounds: Dense Rounds I–III, Seeker Tips. Shields: Shield Plating I–III, RPG Rack. Red Balls: the Recycler (owned), Five-Spread, Orbiter, Hive Ball, Sweaty Balls. Tiers are bought in order; the Wallet pays first, then the Vault. Exactly one Red Ball is equipped (the Recycler by default); it replaces the Recycler once your gun reaches max rank in a run (see Red Ball variants).
- **Between runs only:** the Store and Vault buttons and the Wallet sit on the start and results screens, and are hidden during a run and on the pause menu. Both screens work by keyboard (Tab, arrow keys between tabs, Escape to go back) and by touch.
- Everything is saved under `record.bank` in the same `jab-bluefall-v1` save. Old saves start with an empty bank.

## Red Ball variants

Buy one in the Store's Red Balls tab and equip it. At max rank it fires instead of the Recycler, and the HUD names it (`Weapon MAX · Hive Ball · Power 2`). Every variant out-damages the Recycler at the same level and perks. All variant balls are red, with warm bright highlights. Shots are small, fast and unlabelled.

- **Five-Spread (1,500):** five balls in a ±12° fan. The centre ball hits for 100%. The four outer balls hit for 60% each and curve toward BETAS within 8° of your aim.
- **Orbiter (2,250):** one big ball with three small orbiters. The big ball hits for 100%. On impact the orbiters break off and chase the three nearest other enemies within 25 units, for 50% each.
- **Hive Ball (3,750):** flies to its target (or 60 units out), then hovers for 2.5 s. It fires a mini ball at the nearest enemy within 35 units every 0.2 s, starting at once, for 30% each, then pops. At most 3 hives at once. When all three are out, the oldest pops early once it has hovered 1 s; until then a new Hive Ball just lands as a plain hit.
- **Sweaty Balls (7,500):** two balls side by side, 0.6 units apart, each for 100%. Where each lands it leaves a rain column (radius 3, 1.2 s) that does 25% to every enemy inside every 0.25 s, starting at once. A ball landing in a live column refreshes it. At most 4 columns at once.
- **Splash:** every aimed primary ball (the Recycler's and the variants') bursts on impact like a machine-gun ball. Splash and laser hits never chain.
- Kills by the aimed ball count as `recycled`, and kills by seekers, orbiters, minis and rain count as `child`. Both pay +50% in the hopper.

## Stages

Every four levels the run moves to a new stage, and the change crossfades during the warp: **Deep Space** (levels 1–4), **Nebula Storm** (5–8), **Event Horizon** (9–12), **Molten Core** (13–16), **Neon Megacity** (17–20), **Asteroid Belt** (21–24), **Crystal Cavern** (25–28), **Storm Front** (29–32), **Capital Skyline** (33–36), and **The White House** (37–40). The new level's banner names the stage. Stages change how the game looks, not how it plays.

- Every FX tier and device gets each stage's palette: background, fog, tunnel, rings, dust, stars, nebulae and a coloured stage light.
- On **FX high or ultra** with a mouse, the GPU draws more. Nebula Storm gets a volumetric cloud sky with lightning, which is skipped under reduced motion. Event Horizon gets a black hole with an accretion disk, and the post pass bends light around it. Molten Core gets lava walls, rising embers and heat shimmer. Neon Megacity gets a city of instanced towers that grow out of the walls, with a neon grid and sun.
- No stage background is mostly blue or red, so the balls and the red shots stay readable. The black hole sits away from the spawn point so its lens doesn't bend incoming balls.

## Feel

- **A head on a body.** The view turns toward the reticle, every shot kicks the camera back and punches the FOV, explosions shove the view away from the blast with a springy rebound, big kills and pulses freeze time for a few frames, and the camera breathes (and pants at one shield bar). Aim stays pixel-exact: the shot ray always goes through the reticle of the camera you see.
- **Enemies as threats.** Balls that miss you fly past the side of the screen instead of vanishing (with a stereo whoosh), hesitate and lunge on the final approach, get knocked back and wobble when hit, and announce pairs, hairy balls and splitters with a chevron on the edge they will come from. Edge pointers and a glowing edge show where close enemies are when they are off screen.
- **Sound in space.** Explosions, hits and whooshes pan to where they happen; proximity ticks speed up as the nearest ball closes; at one shield bar the mix muffles and a heartbeat starts; paired approaches can be preceded by a bass drop; kill streaks get stingers; a procedural soundtrack builds layers with the level and the enemy count, ducks on explosions, and drops to a pulse during the warp.
- **Post-process pass** (hand-written, no library): bloom, chromatic aberration on impacts, radial blur during warp, a directional red vignette on the side you were hit from, film grain.
- **Diegetic HUD.** The panels sit in perspective like a cockpit, jolt and flash on a shield hit, the combo pulses, the visor cracks one group per missing shield bar and heals on refill, and the edges glow on the side a ball approaches from. The header hides during a run so the game fills the window.
- **Near-field dust and enemy light.** Dust streaks pass the camera (and stretch in warp); the nearest ball lights the hands in its own colour.

## Toggles

In the toolbar during a run: **Sound** on/off, **Music** on/off, **Mouse look** off/on (desktop only: click the arena to lock the pointer and look with the mouse, the reticle stays centred; Escape unlocks and pauses), **FX: ultra / high / low / off** (graphics quality: `ultra` appears only on a desktop GPU with WebGL2 and a hardware renderer, and adds supersampling up to 2.5x, a wider bloom, denser stars and more stage detail; `low` uses a cheaper bloom and no radial blur or grain, `off` renders directly; it defaults to `low` on touch devices and steps down automatically once per level if frames get slow). All choices save with your best score under `jab-bluefall-v1`.

`prefers-reduced-motion`: camera turn, kick, shake, breathing, hit-stop (halved), HUD jolts, visor animations, chromatic aberration, radial blur and grain are off or static; bloom, panned sound and the static vignette remain. Aim is unaffected.

The White House is an original code-drawn north-front outline: wings, windows, four columns, pediment, roof balustrade, chimneys, flag, fountain and lawn. It grows closer during levels 37–40 and stays behind the victory screen. Its drawing and the other four new set pieces work on touch and FX off; only sky detail depends on quality. No photo or external asset is loaded.

## Running

Open `index.html` directly or serve this folder with a local static server (for example `python -m http.server`). The only runtime dependency is the locally bundled Three.js file in `vendor/`; the game uses no graph data, external services, application navigation, or CDN assets.

Controls: mouse + hold or touch-drag to aim and fire; WASD to dodge; arrows to aim; Q to switch gun; E to fire an RPG; P or Escape to pause. The pause menu offers **Resume run** and **Exit run**, which ends the run like a game over: the score still counts toward your best, and you can change difficulty and play again. On mobile, use the Fire, Guns/Laser, RPG and Pause buttons.

## Android

`python build-android.py` produces `dist/BlueBalls.apk`, a sideloadable app: a full-screen WebView that runs this same `index.html` and `vendor/three.min.js` from the APK assets, locked to portrait, system bars hidden, screen kept on. The Back button pauses a running game and otherwise leaves the app. Best score and settings persist in the WebView's local storage.

It needs a JDK 17+ and an Android SDK with one `build-tools` and one `platforms` package (`sdkmanager "build-tools;35.0.0" "platforms;android-35"`); the script finds them through `JAVA_HOME`, `ANDROID_HOME` or the default install folders and drives `aapt2`, `javac`, `d8`, `zipalign` and `apksigner` directly, so no Gradle or Android Studio is involved. The version code is the commit count, so each new build installs over the last. The signing key `android/keystore/blueballs.jks` is created on the first build and is not committed; keep it, because a phone only updates an app when the new APK carries the same key (otherwise uninstall first). Minimum Android 8.0.

To install: send the APK to the phone (email, Drive, USB), open it, and allow installs from that source when asked. Nothing is uploaded to a store.

## QA and debugging

- `?perf=1` shows a live stats box (frame avg/worst ms, FPS, enemies, draw calls, triangles, memory, time scale, audio state).
- `?debug` (or `window.__BB_DEBUG__=true`) arms `blueballs.debug`: `spawn(type,x,y,z)`, `damage(side)`, `setShield(n)`, `kill(i)`, `warp()`, `setMode(m)`, `setQuality(tier)`, `setStage(i)`, `key(k,down)`, `contextLoss()`, plus `enemies`, `elapsed`, `hooks`. `spawn` takes a fifth `opts` (`{custom,uncounted}`) and falls back to a region's `registerSpawner(type,fn)` for types the core doesn't know. Store seams: `grant(n)` adds n Blue Bucks to the wallet and saves, `setRank(r)` sets kills to `r × kills-per-rank` (so `setRank(5)` is max rank), `setOwned({itemId:tier})` sets owned store tiers (clamped), reapplies the modifiers and saves, `loadBank(raw)` returns the clamped bank for any value without loading it, and `weaponStats()` returns `{rank,cooldown,damage,hitArea,killsPerRank}`. Variants (REGION L): `debug.variants.state` (pool use against capacity, hives, rain columns, failed variants), `debug.variants.arena()` (clear field, no natural spawns or level clear). Family and campaign seams: `debug.setLevel(n,quota)`, `debug.pick(wave)` (the real spawn roll at that level), `debug.spawnEvent(type)` (one real spawn event, e.g. a BROWN pair).
- `window.blueballs` (alias `window.bluefall`) exposes `ready, state, level, quota, warp, weaponRank, weapon, spawned, perks, offers, targets, perf, timeScale, rig, debug, stage, fxTier, bank` and `resetPerf()`. `bank` is a read-only deep copy of the saved store bank `{wallet, vault, goal, owned:{itemId:tier}, equipped, lifetime}`; old saves load with an empty bank and the Recycler equipped. `targets` entries also carry `uncounted` and, for region enemies that have one, a string `phase`.
- `node qa/check.js` is the automated gate: syntax check, region-marker check, API shape, then a headless-Chrome smoke (`qa/harness.html`) that starts a run, fires at a target, forces a shield hit, pauses and resumes, and fails on any page error. `qa/smoke.md` is the manual checklist; paste `qa/console-smoke.js` into DevTools on a `?debug` page for a scripted in-browser smoke.
- The game script is organised around hooks (`on(name,fn)`, listed in the comment at the top of the script) and labelled `REGION A–L` blocks, one per feature area (J is store and vault, K is the blue ball family (stinky, shitty, swollen, brown), L is the Red Ball variants). `node qa/perf-variants.js` prints a headless frame-time table for each variant (SwiftShader, informational). The store, vault, family and variant seams (`STORE_ITEMS`, `loadBank`, `mods`/`applyMods`, `registerVariant`, `damageEnemy`, `contactHit`, `registerSpawner`, hooks `onRunEnd`/`onLevelClear`) are listed in the same comment.

## Campaign validation

`node qa/check.js` includes pair formation, huge-ball health, delayed red shots at all six ranks, 40 level clears, ten stages, victory payout exactly once, completion marks, Expert refills and shield segments. Repeat with `BB_CHROME_FLAGS=--force-prefers-reduced-motion` for accessibility.

`node qa/play-campaign.cjs [url] [FX] [max-level] [seconds]` runs a visible real-time Chrome player with a private temporary save. Set `BB_DIFF=expert` to choose the tier, `BB_PIN=1` to hold shields full for a performance run, or `BB_OWNED=1` for all permanent combat upgrades. Without `BB_PIN` it plays naturally, never dodges or pulses, aims every fourth frame, and prioritises shield/fire-rate/damage perks. It reports win/loss, level, frame percentiles and focus interruptions. A pinned run verifies rendering and progression, not human difficulty. Human play remains the deciding difficulty check.
