# heat (BLUE BALLS): task spec

Status: draft for review. Nothing built yet. Builds on `run-shop.md` (it uses the Pit Stop and the run seed).

## Goal

Give players who have beaten a difficulty a reason to keep going. Before a run, they can switch on **heat modifiers**: handicaps
that each add heat. More heat multiplies score and the run's Blue Bucks payout. They choose how hard it gets, and there is always
a higher heat to beat. **No store price changes.**

## Ownership

- New `REGION S: heat` (JS, CSS S, HTML S).
- Core changes are limited to:
  - the seams below;
  - the start menu (a Heat button beside difficulty).
- REGION J changes only so the trade-in multiplies by the heat bonus.
- REGION F gets a small heat badge on the HUD.
- Hall of Fame rows gain a `heat` field.

## Rules

1. Heat unlocks per difficulty once `record.won[difficulty]` is true for that difficulty, from a win without god mode.
2. Players choose modifiers on a Heat panel opened from the start menu, which shows total heat and the bonus. The choice is saved
   per difficulty.
3. **Bonus = +10% per heat point** to final score and to the run-end payout (`pay × (1 + 0.1 × heat)`, rounded down). The
   victory bonus gets the same multiplier.
4. God mode runs and training get **no** heat bonus. Heat shows as 0 on their results.
5. Heat is fixed when a run starts and can't be changed mid-run.
6. Saved per difficulty: the highest heat won and the best score at each heat. The results screen says "New heat record" when
   one is beaten.

### Starting modifiers (tunable; the gate checks the rules, not these values)

| id | Name | Effect | Heat |
|---|---|---|---|
| `glass` | Glass Visor | Start with 2 fewer shield bars (minimum 1) | 2 |
| `norpg` | Empty Rack | No RPGs; RPG pickups and refills give nothing | 2 |
| `rush` | Rush Hour | Balls 15% faster | 2 |
| `thick` | Thick Skins | Every standard ball takes one more hit | 2 |
| `swarm` | Swarm | Swarm cap +25% | 1 |
| `dry` | Dry Run | No shield refill between levels | 2 |
| `jitter` | Short Fuse | Combo window halved | 1 |
| `blind` | No Warnings | Threat rings off | 1 |
| `broke` | Closed for Business | No Pit Stop this run | 1 |

The maximum is 14 heat (+140%).

## Seams to add

- `heatNow()` returns `{total, ids}` for the run in progress (0 when no run, in training or in god mode).
- `runBoosts` (from run-shop) gains the heat effects, applied at run start. Existing reads of speed, cap, shields and rockets go
  through it, so heat needs no new checks spread through the code.
- Hooks: `onHeat(total, ids)` fires at run start.
- `record.heat = {chosen: {difficulty: [ids]}, best: {difficulty: {maxWon, scoreAt: {heat: score}}}}`, cleaned on load the same
  way `loadBank` cleans the bank. Unknown ids are dropped, and a bad shape becomes the empty default.
- Debug: `debug.heat.set(ids)`, `.now`, `.unlock(difficulty)`.

## Acceptance criteria (each with a gate line)

1. Heat is locked until the difficulty is won without god mode, and unlocked after.
2. Each modifier does what its row says, checked one by one with `debug.heat.set([id])`.
3. The payout and final score at heat N are exactly `floor(base × (1 + 0.1N))`. At heat 0, results are byte-identical to today.
4. God mode and training runs get no bonus.
5. Heat can't change mid-run (the menu control is hidden or refused during a run).
6. Bad saved heat data (unknown ids, strings, negatives) loads as clean defaults.
7. Hall of Fame rows show heat. Old rows read as heat 0.
8. `check`, `check:reduced` and `check:phone` pass with 0 FAIL.

## Out of scope

Daily and weekly runs, challenges (see `challenges.md`), and any store price change.
