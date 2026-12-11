# run-shop (BLUE BALLS): task spec

Status: built 2026-12-10 on `main` (uncommitted). See "As built" at the end for where it differs from this draft.

## Goal

Give every run something new to decide at each stage change, so players keep coming back after the permanent store is bought out.
A **Pit Stop** shop opens inside the run at each stage boundary and offers a few random boosts that last for this run only. Players
pay with the run's Bucks, so spending now means banking less at the end.

## Decisions already made (by the user, 2026-12-10)

1. **When it opens:** every stage change, so after levels 4, 8, ..., 36. That's 9 visits in a 40-level campaign. Level 40 ends
   the run, so there's no shop after it.
2. **Paid from:** the run hopper. Whatever is spent is not traded in at run end.
3. **What it sells:** boosts for this run only. The permanent Store (`STORE_ITEMS`), its prices, the Wallet and the Vault do not
   change. **No permanent price is raised.**

## Ownership

- New `REGION R: pit stop` (JS, CSS R and HTML R marker pairs, after the last region). The shop's logic lives there.
- Core changes are limited to:
  - the level-clear flow (`pickUpgrade` / `offerUpgrades` → shop → `beginWarp`);
  - one new mode, `shop`;
  - the seams listed below.
- REGION J gets one new seam to spend from the hopper. Its trade-in formula is otherwise unchanged.
- Docs: `README.md`, `qa/smoke.md`, `.claude/skills/run-blue-balls/SKILL.md`.

## Flow

1. On a level clear where `state.wave % 4 === 0` and `state.wave < CAMPAIGN_LEVELS`, the existing upgrade pick runs first.
   If every perk is maxed, it's skipped, as it is today. The Pit Stop opens instead of the warp.
2. The game stays frozen while the shop is open, the same as on the upgrade screen. The stage crossfade and warp start only when
   the player leaves with **Continue**.
3. Pause and Escape behave as on the upgrade screen. Exit run from the pause menu still trades in the hopper as it stands.
4. Training, and any run where `state.training` is set, never opens the shop.

## Offers

- Each visit shows **4 offers**, drawn without repeats from the pool below. Items that can't be used right now are left out.
  For example: Patch Kit when shields are full, RPG Refill when the rack is full, and a Red Ball Loan the player already owns.
- **Seeded:** offers come from the run's encounter seed plus the stage index, through the same seeded generator REGION O uses.
  The same seed, stage and difficulty always give the same offers. A later daily-run feature depends on this.
- **Reroll:** once per visit, for 15 Bucks × stage number (stage 1 = 15). It uses the same seed stream, so a reroll is
  repeatable too.
- Each offer can be bought once per visit.

### Starting pool (numbers are first guesses and tunable; the gate checks the rules, not these values)

| id | Name | Effect (this run only) | Base price |
|---|---|---|---|
| `patch` | Patch Kit | Refill one shield bar now | 30 |
| `armor` | Field Armor | +1 max shield bar for the rest of the run | 90 |
| `rpg` | RPG Refill | +1 rocket now (up to the rack size) | 35 |
| `overcharge` | Overcharge | +1 damage for the next stage (4 levels) | 60 |
| `hairtrigger` | Hair Trigger | Guns fire 15% faster for the next stage | 60 |
| `promote` | Field Promotion | The gun jumps one rank now (not past rank 5) | 80 |
| `loan` | Red Ball Loan | Equip one Red Ball you don't own for the next stage | 100 |
| `magnet` | Bounty Magnet | +25% kill pay for the next stage | 50 |
| `slow` | Cold Snap | Balls 10% slower for the next stage | 70 |

- **Price at a visit** = `ceil(base × (1 + 0.35 × (stage − 1)))`, so later stages cost more because the hopper is bigger by then.
- Prices are shown in **Blue Bucks at the run's difficulty multiplier** (`TRADE_MULT`). Spending X Bucks takes `X / mult` from
  the hopper, so what the player sees matches what they lose at trade-in.
- "Next stage" effects end when the following stage starts, or when the run ends.
- Effects stack with the run's perks and the permanent `mods`. They never write to `record.bank`, `mods` or the saved
  record.

## Seams to add

- REGION J: `hopperBucks()` (current hopper as Bucks, rounded down) and `spendHopper(bucks) -> boolean`. It refuses a value that
  is not a finite whole number ≥ 1, or that is more than the hopper. It never goes negative and never touches wallet or vault.
- Core: a `runBoosts` object (damage, cooldown, speed, pay, loan) that `weaponDamage`, `weaponCooldown`, enemy speed, `killValue`
  and the variant choice read. It's cleared at run start and expires per stage.
- Hook `onShop(stage, offers)` when the shop opens and `onShopBuy(id, price)` on each purchase.
- Debug (`?debug` only): `debug.shop.open()`, `.offers`, `.buy(i)`, `.reroll()`, `.close()`, `.plan(seed, stage, difficulty)`.

## Screen

- It's the same kind of panel as the upgrade screen, in the visual-pass HUD style: four cards (name, effect, price,
  affordable or "need N more"), Reroll, Continue, and the hopper balance in Bucks.
- Keyboard: 1–4 buy, R reroll, Enter / C continue, Tab cycles. Touch: tap.
- Accessibility: the panel is a dialog that keeps focus inside it. An unaffordable card stays focusable with `aria-disabled` and
  says how much is missing.
- Phone (320×568 and 390×844, both hands): every card and button is reachable and clears the safe areas.

## Acceptance criteria (each needs a gate line in `qa/check.js`)

1. The shop opens after levels 4, 8, ..., 36 and on no other level, and never in training.
2. The same seed, stage and difficulty give the same 4 offers. A different stage gives a different set.
3. No offer is unusable when shown (full shields → no Patch Kit, and so on).
4. A purchase lowers the hopper by exactly `price / mult`, and the run-end trade-in is lower by the same amount (within one Buck
   of rounding).
5. The purchase is refused if the hopper is short, a second purchase of the same offer is refused, and the hopper never goes
   negative.
6. Wallet, vault, `record.bank.owned`, `STORE_ITEMS` prices and `mods` are byte-identical before and after a shop visit.
7. "Next stage" boosts are active for exactly 4 levels, then gone. Every boost is gone at the start of a new run.
8. The game is frozen while the shop is open: no spawns, no damage, no music change beyond what the upgrade screen does.
9. Exit run from the pause menu during a shop visit trades in the hopper exactly once.
10. Reduced motion, Flashes: Reduced and the phone layouts pass (`check:reduced`, `check:phone`).
11. The packed build (`npm run pack`) opens the shop under the driver.

## Out of scope (separate specs later)

- Heat / risk modifiers, daily and weekly seeded runs, and challenges. This spec only keeps the seeding they will need.
- Any change to the permanent Store, its prices or the Vault.
- Balancing the price numbers against real play. Do a first pass with `npm run drive -- "script qa/drive/autoplay.js"` and leave
  the final call to human play.

## Definition of done

`npm run check`, `check:reduced` and `check:phone` all pass with 0 FAIL on the final code. The work record lists every criterion
with its gate line, and gives a NOT VERIFIED list for anything that was judged by eye.

## As built (2026-12-10)

Code: `REGION R: pit stop` (JS, CSS R, HTML R) in `index.html`, plus these core seams: `runBoosts`/`resetBoosts`, `runHopper`, `pitStop`,
`leaveUpgrade`, and the hooks `onShop`/`onShopBuy`. REGION J gets the `spent` counter. Gate: nine `pit stop:` checks in `qa/harness.html`, and
`R` added to the region check in `qa/check.js`.

Where it differs from the draft:

1. **No new `shop` mode.** The Pit Stop runs inside the existing `upgrade` mode, so freeze, music, camera, HUD and pause rules are the
   upgrade screen's without touching each of their `upgrade` checks. `pitStop.isOpen()` tells the two panels apart.
2. **No pausing inside the shop**, the same as the upgrade screen today. So criterion 9 (Exit run during a visit) can't happen.
   Window blur and app switch call `pause()`, which refuses outside `playing`.
3. **Exact accounting.** The hopper's ball count is not changed by shopping. REGION J keeps `spent` (Bucks) and the trade-in pays
   `floor(balls x mult) - spent`, so criterion 4 holds exactly, not within a Buck. The results line adds "Pit Stop −N".
4. **Field Armor is capped at 12 shield bars.** A Red Ball Loan also covers the special-ammo preview below max rank, because the preview
   uses the same `equippedVariant()`.
5. **Debug names:** `debug.shop.isOpen` (not `open`, which is the method), and `plan()` returns the whole shuffled order (nine ids). The shop
   shows the first four that can be used.
6. **Play scripts** `qa/drive/autoplay.js`, `qa/play-campaign.cjs` and `qa/balance-player.js` press Continue at a Pit Stop and buy
   nothing, so their numbers keep their old meaning. The harness's "leave the upgrade screen" steps also press Continue when the shop shows.
