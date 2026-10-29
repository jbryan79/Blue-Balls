# Orchestrator prompt: Store, Vault, Blue Ball variants, TRADERS

Paste everything below the line into the orchestrator.

---

You are orchestrating a feature build for **BLUE BALLS**, a single-file WebGL arcade shooter at `D:\Dev\Games\Blue Balls`. Read `README.md`, the top-of-script hook list in `index.html`, and `qa/smoke.md` before planning.

## Ground rules for this repo

- All game code lives in `index.html`, split into `// ==== REGION X: ...` / `// ==== END X ====` blocks, with matching `/* ==== CSS X ==== */` and `<!-- ==== HTML X ==== -->` blocks. Features talk through `on(name,fn)` / `emit(name,...)` hooks. The existing regions are A–I.
- New work goes in **REGION J (store and vault)** and **REGION K (traders)**, each with its own JS, CSS and HTML marker pairs. Add `J` and `K` to the region loop in `qa/check.js`.
- Core changes (outside regions) are limited to the **seams** listed under Task 1. Keep them small and commented in the surrounding style (dense one-liners, short `//` comments that explain why).
- The QA gate is `node qa/check.js`, which runs syntax, regions, API shape and a headless Chrome smoke (`qa/harness.html`). It must print no `FAIL`. Every task adds its own harness checks.
- Performance: the game holds 180 fps with about 0.5 ms of CPU per frame on desktop FX ultra, and must stay smooth on Android (FX low, WebView). Pool meshes, use `InstancedMesh` for many small balls, and avoid per-frame allocations. Run the game with `?perf=1` to check.
- Readability rule: blue BETAS and red ALPHAS must always be easy to tell apart, on every stage.
- Harness limits: a plan has 1 to 5 tasks, task titles are short plain words (no `+ : ;`), and workers start from `main`. **Commit the current working tree on `main` before dispatching**, because it has uncommitted stage and exit-run work that the workers need.
- Run Task 1 first and merge it to `main`. Then Tasks 2–5 can run in parallel against it.

## Requirements

### R1. Blue Bucks: earning (persistent)
- Each BETA destroyed during a run adds to a run **hopper**. When the run ends (game over or the pause menu's Exit run), the hopper is traded in for **Sperm**, which go into the **Bank**.
- Trade-in values per kill: BETA 1, cluster member 2, zigzag 2, hairy 5, splitter shard 1, TRADER 4 if caught red or 2 once blue (see R5). A pulse kill pays half. A kill made by a recycled blue ball (rank 5 or a variant) pays +50%.
- Each cleared level pays 5 × level. Each ALPHA hit costs 10 (the hopper never goes below 0).
- Difficulty multiplier on the run total: Beginner ×0.75, Intermediate ×1, Hard ×1.25, Expert ×1.5.
- The results screen shows the trade-in line, for example `142 balls → 213 Blue Bucks (Expert ×1.5) · Vault interest +40`.

### R2. Wallet and Vault (persistent)
- The start menu gets **Store** and **Vault** buttons and shows the Wallet balance. Neither is available during a run.
- Vault: deposit or withdraw any amount at any time between runs.
- Interest: after each run that reaches **level 3 or higher**, the Vault earns 5% of its balance, rounded down and capped at 500 per run. Show the interest on the results screen.
- Goal: the player can pin one store item as their goal. The Vault shows a progress bar of (wallet + vault) / price.
- Purchases draw from the Wallet first, then the Vault.

### R3. Store (permanent unlocks, tiers bought in order)

| Tab | Item | Price per tier | Effect |
|---|---|---|---|
| Guns | Trigger Tuning I–III | 150 / 400 / 900 | +6% fire rate per tier, every rank |
| Guns | Fast Promotion I–II | 600 / 1,500 | Rank-up every 45, then 40 kills (Recycler at 225, then 200) |
| Rounds | Dense Rounds I–III | 250 / 700 / 1,600 | +1 damage per tier on ranks 0–4 |
| Rounds | Seeker Tips I | 800 | Hit area +10% |
| Shields | Shield Plating I–III | 300 / 900 / 2,000 | +1 starting and max shield bar per tier |
| Shields | Pulse Cell I | 700 | Start each run with +1 pulse (cap +1) |
| Blue Balls | Recycler | owned | The current rank-5 gun |
| Blue Balls | Five-Spread | 3,000 | See R4 |
| Blue Balls | Orbiter | 4,500 | See R4 |
| Blue Balls | Hive Ball | 7,500 | See R4 |
| Blue Balls | Sweaty Balls | 15,000 | See R4 |

- The in-run gun ladder stays. Store items modify it; they never skip it.
- Exactly one Blue Ball variant is equipped (default Recycler). It replaces the Recycler when the player reaches max rank in a run.
- The store screen shows owned tiers, the next price, an affordable/unaffordable state, and Equip for variants. It must be fully usable by keyboard and touch, with clear focus states.

### R4. Blue Ball variants (still the strongest weapons)
Every variant must deal more damage per second than the Recycler at the same level and perks. Balls that seek targets or fire automatically **never target ALPHAS**; only the primary ball the player aims can hit an ALPHA, under the existing rules.
- **Five-Spread:** each shot fires 5 blue balls in a fan (±12°). The centre ball does 100% damage; the four outer balls do 60% and curve gently toward BETAS within 8° of the aim.
- **Orbiter:** one big blue ball with 3 small blue balls orbiting it. The big ball hits for 100%. On impact the orbiters break off and chase the 3 nearest other enemies within 25 units, for 50% each.
- **Hive Ball:** the ball flies to its target (or 60 units out), then hovers for 2.5 s, firing a mini blue ball at the nearest enemy within 35 units every 0.2 s (30% damage each), then pops with a small burst. At most 3 hives at once; an older hive pops early if needed.
- **Sweaty Balls** the balls fire in a pair and rains water that sizzles through anything it touches, gets the red balls excited.
- All variants use pooled or instanced meshes and must not drop the frame rate or trigger the FX auto-degrade on desktop.

### R5. TRAITORS (new enemy)
- **What they are:** red balls that defect. They spawn red, labelled **`TRAITORS`** from the moment they appear. They are enemies the whole time, so the player **should shoot them while they are still red**.
- **Never an ALPHA penalty:** shooting a TRAITORS in any phase never costs the ALPHA's 150 points.
- **Must be distinguishable from ALPHAS** without reading the label, because shooting an ALPHA by mistake is costly. Give TRAITORS a distinct label colour (not the ALPHA red) plus a visual tell, such as a slowly pulsing blue rim or core glint on the red ball.
- **Lifecycle:**
  - **Red phase:** drifts in the lane like an ALPHA. Duration by difficulty: Beginner 7 s, Intermediate 5.5 s, Hard 4.5 s, Expert 3.5 s.
  - **Warning phase:** flashes red and blue for exactly **1 second** as a final warning, with an audio cue.
  - **Blue phase:** turns blue and becomes a hostile BETA: it approaches, lunges, and damages the shield on contact, under the same rules as a BETA.
- **Reduced motion and photosensitivity:** the flash stays at or below 3 flashes per second. With `prefers-reduced-motion`, use a steady red-to-blue blend instead of flashing.
- **Rewards:** a kill in the red or warning phase is a "Caught" kill: 3× BETA points and 4 Blue Bucks. A kill in the blue phase pays normal BETA points and 2 Blue Bucks. A pulse destroys TRAITORS in any phase at pulse value.
- **When they appear:** not before **stage 3 (Event Horizon, levels 9–12)**. Keep the first stage a constant, `TRADER_FIRST_STAGE = 2` (0-based), so it can be moved to stage 4 (Molten Core).
- **How many:** they increase each stage after that. Per level: 1 in the first TRAITOR stage, 2 in the next, 3 in the next, and then +1 per stage including after the stage loop wraps at level 21, capped at 6 per level. At most 2 live at once in the first TRADER stage, rising to 4.
- **Level flow:** TRAITORS do not count toward the level quota. When the level clears, any live TRAITORS flies off without penalty.
- **Targeting and API:** variant seekers and Hive mini balls may target TRADERS in any phase. `blueballs.targets` includes them with `kind:'TRAITOR'` and `phase:'red'|'warn'|'blue'`, and `blueballs.debug.spawn('TRAITOR')` works.
- **Docs:** a menu or tutorial line explains: "TRADERS start red but are enemies. Shoot them before they turn blue."

### R6. Save data and compatibility
- Store everything in the existing save (`localStorage` key `jab-bluefall-v1`) under `record.bank = {wallet, vault, goal, owned:{itemId:tier}, equipped, lifetime}`.
- Old saves load with an empty bank and the Recycler equipped. Bad values are clamped (no NaN or negative money).
- Best scores, difficulty, settings and FX tier are unchanged.

### R7. Docs and QA
- Update `README.md` (store, vault, variants, TRADERS) and `qa/smoke.md` (manual checks), and record measured numbers in `qa/perf.md`.
- Expose `blueballs.bank` (read-only copy) and debug helpers: `debug.grant(n)` adds Blue Bucks, and `debug.setRank(5)` jumps to max rank for testing variants.

## Tasks (five, run Task 1 first)

1. **Core seams and save.** Add a modifiers object read by `fire()` (cooldown, damage, hit area), `weaponRank()` (kills per rank), and `start()` (starting and max shield, pulses). Make rank-5 `bolt()` delegate to the equipped variant when one is registered. Add the `record.bank` schema, migration and clamping, the `blueballs.bank` getter, `debug.grant`, `debug.setRank`, and empty J and K region markers plus the `qa/check.js` updates. Harness checks: an old save loads, and the modifiers change fire rate, damage and shields as specified.
2. **Economy and vault.** Implement R1 and R2 in REGION J: hopper tallying through hooks, trade-in at run end (game over and Exit run), the results line, Vault deposit and withdraw, interest with the level-3 gate and cap, and goal progress. Harness checks: the trade-in maths for a scripted run on each difficulty, interest paid and not paid, and withdraw/deposit bounds.
3. **Store menu.** Implement the R3 UI and purchase logic in REGION J: tabs, tier rules, wallet-then-vault payment, equip, goal pin, keyboard and touch. Match the existing overlay and button styles. Harness checks: buying with insufficient funds is refused, tiers buy in order, purchases persist across a reload, and equip persists.
4. **Blue ball variants.** Implement R4: Five-Spread, Orbiter and Hive Ball, registered through the Task 1 seam. Harness checks: each variant fires at rank 5 with no errors, deals more damage per second than the Recycler in a scripted target test, and seekers and mini balls never hit an ALPHA (spawn ALPHAS next to BETAS and assert no penalties). Record frame numbers in `qa/perf.md`.
5. **Trader balls.** Implement R5 in REGION K. Harness checks: no TRADERS before stage 3 and the right counts per stage, the red → warning (1.0 s) → blue timing per difficulty, no ALPHA penalty when shooting a red TRADER, Caught kills pay 3× points and 4 bucks, blue TRADERS can damage the shield, and live TRADERS leave when a level clears.

## Done means

- `node qa/check.js` passes with the new checks. There are no console errors on `file://` or on `python -m http.server`.
- Desktop FX ultra still holds the display rate with Hive Balls and 4 TRADERS active. FX low has no new stutter.
- An Intermediate run to level 10 pays roughly 250–400 Blue Bucks.
- `python build-android.py` builds, and the APK runs the store and TRADERS.
- One summary report in `docs/orchestrate/report.md`: what shipped, any deviations from this spec, and measured performance.
