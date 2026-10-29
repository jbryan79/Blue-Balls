# economy-store (BLUE BALLS, step 2 of 4): work record

Branch `worktree-task-economy-store`. The worktree was created at `877364f`, behind `main`, without the core seams. I fast-forwarded it to
`main` (`7027edf`) before starting (plain fast-forward, no merge commit).

## What I built (all inside REGION J: JS, CSS J, HTML J)

- **Hopper (R1).** `onKill` adds `killValue(e)`: BETA 1, cluster member (has `e.group`) 2, zigzag 2, hairy 5, shard 1, TRAITOR 4 red/warn or 2
  blue. `killedBy==='pulse'` pays half; `'recycled'` or `'child'` pays +50%. `onLevelClear(wave)` adds 5 x wave. `onPenalty` takes 10
  (floor 0). The hopper is reset when a run starts (`onMode` playing from ready/over), so it survives pause and the upgrade screen.
- **Trade-in.** `onRunEnd` (game over and Exit run): `pay = floor(floor(hopper) x mult)` into `wallet` and `lifetime` (payouts only; grants and
  interest are not counted). Interest runs when `state.wave >= 3`: `min(500, floor(vault x .05))` into the vault. A `traded` flag stops a double
  payout. Line: `142 balls → 213 Blue Bucks (Expert ×1.5) · Vault interest +40` (interest part left off when none was paid). `save()` follows.
- **Menu row.** A Wallet label plus Store and Vault buttons, inserted after `#menu-difficulty`; hidden unless mode is `ready` or `over`.
- **Vault overlay.** Deposit and withdraw by number box or by quick buttons (100, half, all). A move must be a finite whole number >= 1 and
  no more than the source balance; NaN, negatives, text, booleans, empty and overdrafts are refused with a message and move nothing. Goal bar =
  `(wallet+vault) / price of the pinned item's next tier`, floored to a whole percent, with `role=progressbar`.
- **Store overlay.** Tabs Guns / Rounds / Shields / Blue Balls (roving tabindex, Left/Right/Home/End). One card per catalogue item with owned
  tiers, next price, an affordable/need-N-more line, Buy, Pin as goal and (variants) Equip. Tiers go in order; payment is wallet first, then
  vault; Buy refuses when wallet + vault < price; a maxed item reads "Owned". After every purchase `applyMods()` and `save()`. A pinned goal that
  gets maxed unpins itself. Equip is allowed only for owned Blue Balls items; an unbuilt variant is harmless (the core falls back to the Recycler,
  checked in the harness).
- **Accessibility.** Real buttons, `role=dialog aria-modal`, focus goes to the title on open, Tab wraps inside the panel, Escape closes (capture
  phase, so it beats the core's pause key) and focus returns to the opening button, `:focus-visible` outline, live status lines. An unaffordable
  Buy uses `aria-disabled` (still focusable, and it explains how much is missing); a maxed one is truly disabled and focus moves to a live button.
  Both screens are closed during a run and on the pause menu (`canOpen()` also guards `buy` and `move`).
- **Debug helpers (REGION J, on `debugApi`).** `hopper`, `killValue(e)`, `setBank(raw)`, `buy(id,tier)`, `equip(id)`, `pin(id)`, `vault(dir,amount)`.

No core change was needed. Every seam I used exists on `main`.

## Files changed

`index.html` (REGION J, CSS J, HTML J only), `qa/harness.html` (new "Economy, Vault and Store" section before the errors line; one real reload),
`README.md` (Store and Vault section), `qa/smoke.md` (checks 23-25, debug list), this file. "In plain words" blocks are beside the JS, CSS and HTML J
blocks and the harness section.

## Balance simulation (Intermediate, run to level 10)

Script (scratchpad, not in the repo) replays `pickSpawn`/`spawnNext` and the quotas (level 1: 8, then 6+2w). Expected hopper by player skill:

| Play | Kills | Hopper |
|---|---|---|
| Perfect (every ball, no ALPHA hit), cleared levels 1-9 | 197 | **552** |
| Same, also clearing level 10 | 197 | 602 |
| 90% of balls, 1 ALPHA hit per level | 177 | **419** |
| 80% of balls, 2 ALPHA hits per level | 158 | **286** |

Per-level base (perfect): L1 11, L2 17, L3 19, L4 24, L5 36, L6 36, L7 42, L8 43, L9 47, L10 52; clear bonuses 5-45 add 225 in total. Ranks stay below 5
before ~250 kills, so no recycled bonus applies. **Result: a typical run lands at roughly 290-420, at or just above the 250-400 target; perfect play is 552.**
I did not change the spec's values. If the orchestrator wants the typical run inside 250-400, the clear bonus (225 of it) is the lever.

## Verification

- `node qa/check.js`, two runs in a row:
  - run 1: `exit 0 · 130 PASS · 0 FAIL`
  - run 2: `exit 0 · 130 PASS · 0 FAIL`
- New checks (58): trade-in on Beginner/Hard/Expert/Intermediate (21 from scripted kills, 1.5 from a 3-ball pulse, -10 from a real ALPHA hit, +5 for a real
  level clear, exact payout, wallet, lifetime and results line); interest at level 3, none at level 2, cap 20,000 -> +500, and the spec's sample line;
  Vault bounds and bad input; quick amounts; goal bar; Escape; Store refusal, tier order, wallet-then-vault, maxed item, equip, pin, arrow keys, Tab
  wrap; variant fallback; closed during a run and on pause; persistence across one reload; default bank restored.
- Visual: the Store at the narrowest window Chrome allowed (503 px wide) showed no horizontal scroll, four tabs on one row and stacked cards.
  The exact 390x844 size and a real touch device were **not** checked; `qa/smoke.md` item 24 covers them by hand.

## Open or uncertain

- A splitter is not in the contract's value list; it pays like a BETA (1), and its shards pay 1 each. Say if you want 2.
- Cluster and TRAITOR values are covered only by the pure `killValue` logic and the simulation, not by a scripted run (no debug spawn for clusters;
  REGION K has not landed).
- Typed vault amounts above the balance are refused, not clamped. A non-integer such as 1.5 is floored.
- The pause/blur path of the core calls `pause()`, which is a no-op between runs, so an open Store is unaffected.
