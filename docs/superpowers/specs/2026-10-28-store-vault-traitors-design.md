# Store, Vault, Blue Ball variants, TRAITORS: design contract (2026-10-28)

The requirements are in `docs/orchestrate/store-vault-traders-prompt.md` (R1–R7). This file adds the
orchestrator's decisions and the cross-task contract. Where the two disagree, this file wins.

## How the work is split

Everything lives in `index.html`, so the tasks run **one after another**, each starting from the
previous one merged on `main`:

1. `core-seams`: the seams below, the save schema, debug helpers, empty REGION J/K markers.
2. `economy-store`: R1, R2, R3 in REGION J (spec Tasks 2 and 3 together).
3. `traitors`: R5 in REGION K.
4. `variants`: R4 (Five-Spread, Orbiter, Hive Ball, Sweaty Balls) in a new REGION L.

Each task adds its own checks to `qa/harness.html` (append a new section, keep the old ones), its
README and `qa/smoke.md` lines, and its numbers in `qa/perf.md`.

## Decisions

- **Names.** The on-screen word is `TRAITORS` (label, menu line, README). Code uses `type:'traitor'`,
  `kind:'TRAITOR'` and the constant name `TRADER_FIRST_STAGE` exactly as the spec wrote it. The menu
  line reads: "TRAITORS start red but are enemies. Shoot them before they turn blue."
- **Currency.** The currency is **Blue Bucks** everywhere (the spec's "Sperm" is the same thing).
- **Variants live in REGION L** (`// ==== REGION L: blue ball variants ====`, CSS L, HTML L), added by
  the variants task, plus `L` in the `qa/check.js` region loop.
- **Sweaty Balls** (spec text is loose): each shot fires two blue balls side by side, ±0.6 units apart,
  each at 100% of the Recycler's damage. Where a ball lands (or at 60 units out), it leaves a rain
  column, radius 3 units, for 1.2 s. Pool the droplets in an `InstancedMesh`. Every BETA-family enemy
  or TRAITOR inside the column takes 25% damage every 0.25 s. The rain pierces, so it hits everything
  inside. An ALPHA inside the rain is **never damaged and never penalised**. It gets "excited" for 2 s
  instead: its glow brightens and it wobbles, and it moves sideways 30% faster. It stays red and keeps
  its ALPHA label. At most 4 rain columns at once; the oldest ends early.
- **Store item ids:** `trigger` (3 tiers), `promotion` (2), `dense` (3), `seeker` (1), `plating` (3),
  `pulsecell` (1), and the variants `recycler` (always owned), `fivespread`, `orbiter`, `hive` and
  `sweaty`, each 1 tier.
- **Modifier maths:**
  - **Trigger Tuning:** cooldown ÷ (1 + 0.06·t).
  - **Fast Promotion:** kills per rank are 50, 45 or 40, so max rank comes at 250, 225 or 200 kills.
  - **Dense Rounds:** +t damage on ranks 0–4 only.
  - **Seeker Tips:** hit radius ×1.10.
  - **Shield Plating:** starting and max shield 5 + t.
  - **Pulse Cell:** starting pulses +1 and `pulseCap` +1.
  - The modifiers are worked out again from `record.bank.owned` when a run starts and after every
    purchase.

## Core seams (built by `core-seams`, used by every later task)

Keep each one small and commented in the surrounding style.

- `const mods={cooldown:1,damage:0,hitArea:1,killsPerRank:50,shield:0,pulses:0}` and
  `applyMods()`, which rebuilds it from `record.bank.owned` using the maths above. `fire()`,
  `weaponDamage()`/`bolt()` damage, the hit test, `weaponRank()` and `start()` read it. The HUD's
  "kills to upgrade" uses `mods.killsPerRank`.
- **Save:** `record.bank={wallet,vault,goal,owned:{},equipped:'recycler',lifetime}`.
  - `loadBank(raw)` clamps every number to a finite integer ≥ 0, drops unknown item ids and caps
    tiers at each item's max.
  - An unknown or unowned `equipped` falls back to `'recycler'`. A missing bank gives the empty
    default.
  - `save()` persists it. Settings, bests and FX are unchanged.
- **Catalogue:** a frozen `STORE_ITEMS` array in core: `{id,tab,name,prices:[...],desc}`. The store
  UI renders from it, and `applyMods` reads tiers from it.
- **Variant registry:** `registerVariant(id,impl)`, where `impl={fire(start,end,target,damage),update(dt),reset()}`.
  - At rank 5, `bolt()` delegates to `variants[record.bank.equipped]` when one is registered and it
    is not `'recycler'`. Otherwise the current Recycler path runs unchanged.
  - The core calls `reset()` on every variant in `start()`. The variant's `update(dt)` runs while the
    game is playing.
  - Expose `damageEnemy(e,damage,point,src)`, the existing hit/kill path that variants use for their
    child balls. It **only accepts members of `enemies`**, never a red ball.
- **Kill source:** before `emit('onKill',...)`, the core sets `e.killedBy` to one of these:
  - `'gun'`: ranks 0–4.
  - `'recycled'`: a Recycler or variant primary ball.
  - `'child'`: a variant seeker, orbiter, mini ball or rain.
  - `'pulse'`: a pulse.

  `emit` passes at most 3 arguments, so this is a property on the enemy, not a 4th argument.
- **New hooks**, added to the hook list comment and to `hooks`:
  - `onPenalty(redBall)`: an ALPHA was hit and the 150 points were charged.
  - `onRunEnd(lines)`: called by `gameOver()` (game over and Exit run) before the results text is
    built. `lines` is an array that regions push extra result lines onto, and the core joins them
    below the existing text.
  - `onLevelClear(wave)`: the level's quota was met, emitted once at the moment the warp/upgrade
    starts.
- **Custom enemies:**
  - An enemy with `e.custom=true` is moved by its own region. The core's approach/lunge/pass motion
    skips it, but it still gets hit tests, labels, pulse, `destroy()` and `targets`.
  - An enemy with `e.uncounted=true` does not hold back the level clear and is left out of the
    "remaining" count.
  - Its contact damage still goes through the core's shield-hit code, through a small exported
    helper `contactHit(e)`, so the rules match a BETA's.
- **`targets`:** each entry passes through `kind`, plus `phase` when the enemy has one.
- **Debug:** `debug.spawn(type,...)` falls back to `spawners[type]` (`registerSpawner(type,fn)`) for
  types the core doesn't know, so `debug.spawn('TRAITOR')` works once REGION K registers it. Also add:
  - `debug.grant(n)`: adds n Blue Bucks to the wallet and saves.
  - `debug.setRank(r)`: sets `state.kills` to `r·mods.killsPerRank`.
- **Read-only bank:** the `blueballs.bank` getter returns a deep copy of `record.bank`. Add `bank` to
  the getter list in `qa/check.js`.
- **Regions:** empty REGION J (`store and vault`) and REGION K (`traitors`) markers in JS, CSS and
  HTML, with `J` and `K` in the `qa/check.js` loop. The variants task adds L.

## Contract between later tasks

- **TRAITOR enemies** are in `enemies` with `type:'traitor'`, `kind:'TRAITOR'`,
  `phase:'red'|'warn'|'blue'`, `custom:true` and `uncounted:true`. They die through the core path, so
  `onKill` fires with `e.type==='traitor'` and `e.phase`.
- **Hopper values per kill.** REGION J owns the hopper and the trade-in. It reads `onKill`:
  - **Base pay:** BETA 1, cluster member 2, zigzag 2, hairy 5, shard 1, TRAITOR 4 in the red or warn
    phase and 2 in the blue phase.
  - **Pulse:** pays half.
  - **`recycled` or `child` kill:** pays +50%.

  The hopper keeps fractions and rounds down when the run is traded in.
- **Variants** target only `enemies`, so they can never reach a red ball. TRAITORS are valid targets
  in every phase.

## Verification notes

Headless Chrome uses SwiftShader, so frame times measured there are informational. Record them in
`qa/perf.md` as headless numbers. The desktop-GPU and Android numbers need a real device, and the
final report lists them as unverified unless someone measures them.
