# BLUE BALLS: Store, Vault, Blue Ball variants, TRAITORS (orchestration report, 2026-10-29)

**The result:** R1–R7 from `store-vault-traders-prompt.md` are built, reviewed, merged and verified on
`main` (`255e7c9` plus this report). `node qa/check.js` passes with **190 PASS, 0 FAIL**. Nothing was
pushed. The previous report (the immersion overhaul) moved to `report-immersion.md`.

## What shipped

| Step | Region | What it does |
|---|---|---|
| core-seams | core | <ul><li>Store modifiers (`mods`/`applyMods`) and the `STORE_ITEMS` catalogue</li><li>`record.bank` save, with migration and clamping</li><li>variant registry, `damageEnemy`, kill source (`e.killedBy`) and the `custom`/`uncounted` enemies</li><li>`contactHit`, `registerSpawner` and the hooks `onPenalty`/`onRunEnd`/`onLevelClear`</li><li>`blueballs.bank`, `debug.grant/setRank/setOwned/loadBank`</li></ul> |
| economy-store | J | <ul><li>Run hopper and trade-in at game over and Exit run, with the difficulty multiplier and the results line</li><li>Vault deposit/withdraw, 5% interest (level 3+ only, capped at 500) and goal progress</li><li>Store with 4 tabs: tiers in order, wallet then vault, equip, pin, keyboard and touch</li></ul> |
| traitors | K | <ul><li>TRAITORS: red phase, then a 1.0 s warn (2 Hz, or a steady blend under reduced motion), then a hostile blue BETA</li><li>Lime `TRAITORS` label and a pulsing blue rim</li><li>Never an ALPHA penalty; a Caught kill pays 3× points and 4 bucks</li><li>Stage-scaled counts from Event Horizon (`TRADER_FIRST_STAGE = 2`); they fly off on a level clear</li></ul> |
| variants | L | Five-Spread, Orbiter, Hive Ball and Sweaty Balls on pooled `InstancedMesh`es. Child balls only ever hit `enemies`, never ALPHAS. |

## Deviations from the spec (all recorded in `docs/superpowers/specs/2026-10-28-store-vault-traitors-design.md`)

- **Run order.** The tasks ran **one after another**, not "Tasks 2–5 in parallel". All the code lives
  in `index.html`, and the harness rule is one owner per file.
- **Tasks combined.** Spec Tasks 2 and 3 became one task (economy-store), since both live in
  REGION J.
- **Variants region.** Variants got their own **REGION L**.
- **Names.** The on-screen word is **TRAITORS** everywhere. The code uses `type:'traitor'`,
  `kind:'TRAITOR'` and the constant `TRADER_FIRST_STAGE` exactly as specified. The currency is
  **Blue Bucks** (the spec's "Sperm").
- **Sweaty Balls** had a loose spec, so it was defined as follows:
  - two balls side by side, each at 100%;
  - each leaves a rain column (radius 3, 1.2 s) that does 25% every 0.25 s to the enemies inside;
  - at most 4 columns;
  - ALPHAS in the rain get "excited" (glow, wobble, +30% drift) but are never damaged or penalised.
- **Hive cap.** "Older hive pops early" now happens only after it has hovered 1 s. Before that, the
  new ball lands as a plain 100% hit. Without this rule, constant fire popped every hive after about
  0.2 s.
- **Seeker Tips.** It widens BETA hitboxes only, not ALPHA ones, so it can never add friendly fire.
- **ALPHA shots at max rank.** A rank-5 shot that an ALPHA stops always flies as the core Recycler
  ball, so the penalty rule stays in one place.

## Verification

- **QA gate:** `node qa/check.js` on `main` gives 190 PASS, 0 FAIL. Each task ran it at least twice,
  each fresh reviewer ran it 2–12 times, and the orchestrator ran it before every merge. The new
  checks cover:
  - save migration and clamping;
  - modifiers;
  - the trade-in maths on all 4 difficulties;
  - interest paid, not paid and capped;
  - vault bounds;
  - store refusal, tier order, wallet-then-vault payment and persistence;
  - TRAITOR counts and caps by stage (including after the wrap), phase timing per difficulty, no
    penalty, Caught pay, blue contact damage and fly-off on a clear;
  - each variant firing with bounded pools;
  - damage per second beating the Recycler;
  - no ALPHA penalties from child balls or rain;
  - the Hive cap and hover;
  - the Sweaty pair opening two columns.
- **Two flakes fixed along the way** (harness only):
  - after a reload, the iframe now waits on its own animation frames;
  - the Expert visor-paint test retries the kill (the chance per kill is 0.8).
- **Damage per second** (seeded scripted field):

  | weapon | dmg/s |
  |---|---:|
  | Recycler | 12.2 |
  | Five-Spread | 31.0 |
  | Orbiter | 35.8 |
  | Hive | 19.7 |
  | Sweaty | 21.1 |

- **Balance:** a simulated Intermediate run to level 10 pays about **290–420 Blue Bucks** for typical
  play (552 for perfect play). That is at or just above the 250–400 target, so the spec values are
  unchanged.
- **`file://`:** headless Chrome loads to "Start run" with 0 console errors. The Store, Vault, Wallet
  and the TRAITORS line render.
- **Android:** `python build-android.py` builds `dist/BlueBalls.apk` (281 KB, version 1.29).
- **Performance** (`qa/perf.md`):
  - On a real desktop GPU, FX high with 4 live TRAITORS: 0.69 ms CPU average at about 150 fps.
  - Headless SwiftShader with each variant and 4 TRAITORS: 1.0–1.7 ms CPU in steady state, about the
    same as the Recycler.

## Not verified

- **Display rate and auto-degrade.** Not measured on desktop **FX ultra** with Hive Balls and 4
  TRAITORS, so whether the display rate holds or the FX auto-degrade trips is unknown (`qa/smoke.md`
  item 33).
- **Android FX low.** Nothing was measured on a phone. The APK builds, but no one has installed it to
  check that the store and TRAITORS work on a device.
- **Readability by eye.** Variant balls on every stage, and TRAITOR readability under reduced motion,
  were not checked by eye. The label contrast was computed (at least 16:1) but not screenshotted for
  the variants.
- **390×844 store layout.** Covered by CSS and a manual smoke item, but not measured.

## Open items

- **First-use Hive hitch.** One hitch of 190–255 ms on the first Hive Ball use per session
  (SwiftShader only, cause not isolated). Check it with DevTools Performance on a real GPU.
- **Sweaty Balls balance.** The 15,000-buck Sweaty Balls is out-damaged by the cheaper Orbiter and
  Five-Spread. It follows the agreed numbers, but it is a design follow-up.
- **Untested fallback.** The failed-variant fallback in `bolt()` has no automated test.
- **Small notes:**
  - a kill that is both a pulse and recycled pays half (pulse wins);
  - a splitter pays 1;
  - a typed vault amount like 1.5 is floored.

## Process notes

- **Retries:**
  - core-seams needed 2 retries (a flaky reload test).
  - variants needed 2 retries, and after the second the worker still hadn't made two review fixes
    (the Sweaty twin columns and the Hive hover). The orchestrator made those fixes in the branch, and
    a fresh reviewer passed them.
  - economy-store and traitors passed on the first review.
- **Leftover folders.** Every worktree was unregistered. The empty folders under
  `.claude/worktrees/` linger, because `git worktree remove` reports "Invalid argument" on this
  machine. They are gitignored and safe to delete by hand.
