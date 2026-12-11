# challenges and achievements (BLUE BALLS): task spec

Status: draft for review. Nothing built yet. It can reference heat (`heat.md`) and the Pit Stop (`run-shop.md`). If those aren't
built yet, the entries that depend on them stay hidden.

## Goal

Give each run a side goal (**challenges**, always 3 active, replaced as they're done) and give long-term players a list to
complete (**achievements**, one-time). Both pay Blue Bucks into the Wallet. **No store price changes.**

## Ownership

- New `REGION T: challenges` (JS, CSS T, HTML T).
- Hooks only: it listens to existing events (`onKill`, `onDamage`, `onLevelClear`, `onRunEnd`, `onRankUp`, `onBoss`,
  `onShopBuy`, `onHeat`) and changes no game rules.
- REGION J gets one seam, `grantReward(bucks, reason)`, which pays into the Wallet and records it. Lifetime earnings count it the
  same way as a payout.

## Challenges

1. Always **3 active**. When one completes, it's paid and a new one replaces it at the next run start (never mid-run).
2. One free **swap** per local calendar day replaces a challenge the player doesn't want.
3. Progress counts only in runs that aren't training and aren't god mode. A "single run" challenge resets each run.
4. Rewards: 50–300 Bucks, scaled by how hard the challenge is. Paid at run end, shown as its own line on the results screen.
5. Shown on the start menu (name, progress bar, reward) and as a small tracker on the pause menu. When one completes mid-run, a
   short notice appears that stays out of the middle of the screen (same rule as the upgrade banner).

### Starting pool (about 20; tunable)

| Kind | Examples |
|---|---|
| Single run | Clear a stage without losing a shield bar · 50 kills with the laser in one level · Beat a boss with finger guns only · Reach level 12 without using an RPG · Get a ×10 combo |
| Over several runs | Pop 1,000 balls · Kill 50 hairy balls · Win 3 boss fights · Spend 500 Bucks at Pit Stops |
| Stage / variant | Clear Molten Core on Hard or above · Clear a stage with each Red Ball equipped |
| Heat (hidden until heat exists) | Win at heat 3+ · Clear 10 levels with Glass Visor on |

## Achievements

1. A permanent list of about 30. Each one is earned once, pays a one-time reward (100–1,000 Bucks) and shows a badge with the
   date earned.
2. Examples: first win on each difficulty · all ten stages seen · every Red Ball owned · 10,000 lifetime balls · win at heat 7 and
   heat 14 · 30-day challenge streak · win without buying at a Pit Stop.
3. They're shown in an Achievements panel opened from the start menu. Locked ones show their goal. None of them are secret.
4. Achievements earned before this feature existed aren't paid backwards, except "first win on each difficulty", which is
   granted once from `record.won` on first load. That grant is one time only and pays no Bucks.

## Save and safety

- `record.challenges = {active: [{id, progress}], swapDay, done}`, `record.achievements = {id: 'YYYY-MM-DD'}`.
- Both are cleaned on load like `loadBank`: unknown ids are dropped, progress is clamped to the goal, dates must match
  `YYYY-MM-DD`, and a bad shape becomes the empty default.
- A reward is paid exactly once. The paid flag is saved in the same `save()` as the Bucks, so a reload can't pay twice.
- Debug: `debug.challenges.list`, `.set(ids)`, `.progress(id, n)`, `.swap()`, `debug.achievements.grant(id)`, `.reset()`.

## Acceptance criteria (each with a gate line)

1. There are always 3 active challenges, a completed one is replaced only at the next run start, and the free swap works once per
   day.
2. Each starting challenge and achievement completes under a driver scene or debug setup and pays its reward once (reload,
   check, no second payment).
3. Training and god mode progress nothing.
4. Bad saved data loads as clean defaults.
5. Wallet change = sum of the rewards shown on the results screen, and `STORE_ITEMS` prices are unchanged.
6. The mid-run notice stays out of the middle 240 px square and clears the phone controls.
7. `check`, `check:reduced` and `check:phone` pass with 0 FAIL.

## Out of scope

Daily and weekly seeded runs, shared leaderboards (they need a server), and cosmetics.
