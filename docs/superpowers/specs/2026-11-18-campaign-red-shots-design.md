# BLUE BALLS: 40-level campaign, red-ball shots, pairs, easier upgrades

Date: 2026-11-18. Status: implemented on 2026-11-19 at the user's request; validation and measured tuning deviations are recorded in qa/campaign-review.md. Base commit: `914bf1b` on `main`.

Lines marked **(the owner)** are what he asked for. Lines marked **(call)** are the designer's choices and can be overruled.

## 1. Why

the owner's daughter plays the game on Expert, the hardest tier, and gets through all five stages almost twice in one run (about level 35
to 40). Today's Expert is therefore the floor for the new difficulty, not the ceiling. The game then has
nothing new to show her, it never ends, and its upgrades are slow to earn and hard to notice. the owner wants more stages, a real ending,
upgrades that are easier to get and obvious when you have them, and a top difficulty that takes real practice to beat.

## 2. Goals

1. **(the owner)** At least five more stages. The last one has a line drawing of the White House in the background.
2. **(the owner)** The game ends with a win screen when the last level is cleared.
3. **(the owner)** On Expert, winning is virtually impossible without a lot of practice.
4. **(the owner)** Weapon and shield upgrades are easier to get, and the player can clearly see the difference each one makes.
5. **(the owner)** The player shoots red balls. Blue balls explode with fragments flying out when destroyed.
6. **(the owner)** The enemy line-up is: blue balls, hairy blue balls, splitters, big blue balls (much larger), and TRAITORS. Red ALPHAS stay
   red and stay friendly.
7. **(the owner)** Balls arrive in pairs.

## 3. Non-goals

- The reported "game slows down in quiet sections" problem. It was measured (180 fps through level 26 on FX ultra, sound suspended) and
  not reproduced; it stays a separate open item.
- New Store items, new perks, new weapon variants, multiplayer, accounts, leaderboards.
- Embedding the reference photo. The White House is drawn in code.
- Rebalancing the Vault or its interest.

## 4. Anti-goals (these would make it a failure even if it works)

- Red shots that can be mistaken for friendly red ALPHAS or red-phase TRAITORS.
- Beginner or Intermediate becoming harder than they are today in levels 1 to 20.
- A new Expert that a player who nearly reaches level 40 on today's Expert can win in her first few sessions.
- An existing save losing its wallet, vault, owned items or best scores.
- The game no longer running as one `index.html` plus `vendor/three.min.js`, or `pack.py` / `build-android.py` no longer working.
- A frame-rate drop on desktop. Measured by the scripted player (section 8.3) on the owner's desktop (RTX 5070 Ti, 180 Hz), real GPU, FX
  ultra, Expert, levels 1 to 40: on every level the game's own CPU cost per frame averages under 1 ms and the 99th-percentile frame
  gap stays under 10 ms. Baseline at `914bf1b`, levels 1 to 26 on Intermediate: 0.38 to 0.65 ms and 6.2 to 7.8 ms.

## 5. Constraints

- One file, `index.html`, with the Three.js bundle in `vendor/`. No image, font or network assets.
- Code stays inside the existing `// ==== REGION X ====` blocks; a new region gets its own marker pair and is added to the marker check in
  `qa/check.js`.
- Keep the repo's "In plain words" comment habit on new rule code.
- `node qa/check.js` must exit 0 after every step. Checks that assert removed behaviour (zigzags, clusters, the blue Recycler ball, the
  endless loop) are rewritten to assert the new behaviour, not deleted.
- Honour `prefers-reduced-motion` and the FX tiers (off, low, high, ultra) as the existing stages do.
- Work on a branch, not `main`. No push. `README.md`, `qa/smoke.md` and `qa/perf.md` are updated in the step that changes what they say.

## 6. Approaches

1. **Three playable steps (chosen by the owner).** Step 1 changes how the game plays, step 2 adds the 40-level campaign and difficulty, step 3
   adds the scenery. The game is playable and passes the gate after each step, so play-testing step 1 informs the difficulty in step 2.
2. **Everything in one pass.** One build and one review, but the difficulty would be tuned on top of gameplay nobody has played.
3. **Parallel workers per area.** Fastest by the clock, but red shots, pairs and the difficulty curve all edit the same firing and
   spawning code in one file, so merges would conflict.

Each step gets its own implementation plan and its own review.

## 7. Step 1: how it plays

### 7.1 Red-ball shots

- **(the owner)** Every shot is a red ball. **(call)** That applies to all six gun ranks and to the four Store variants (Five-Spread,
  Orbiter, Hive Ball, Sweaty Balls), including their child balls and rain.
- **(call)** Ranks 0 to 4 stop being an instant beam. Each shot is a ball that flies from the muzzle to the target and deals its damage on
  arrival, using the path the top-rank ball already uses (`bolt()` with `recycled:true`, `landRecycled()`): it tracks a live target, so a
  shot that was on target when fired still lands. A miss flies 150 units and fades.
- **(call)** Pay does not change with the look. Kills by rank 0 to 4 shots stay tagged `gun` and pay the plain rate; only rank 5 and
  variant balls keep the `recycled` / `child` tag and its +50%. Otherwise, with prices halved, money would come about three times faster.
- **(call)** Each rank looks different, so a rank-up is visible in the shots themselves:

  | Rank | Name | Shot look |
  |---|---|---|
  | 0 | Standard | small red ball |
  | 1 | Rapid Fire | small red ball, visibly faster stream |
  | 2 | Heavy Rounds | larger red ball |
  | 3 | Overdrive | larger ball with a short trail |
  | 4 | Impact Core | large ball, trail, a shock ring where it lands |
  | 5 | Red Ball Recycler | largest ball, brightest glow, trail and shock ring |

- **(call)** To keep shots apart from ALPHAS and TRAITORS: shots are small, fast, have a white-hot centre and (from rank 3) a trail, and
  carry no label. ALPHAS and TRAITORS keep their size, wire shell, label and drift. The builder picks exact colours; the test is that a
  screenshot with a shot, an ALPHA and a red TRAITOR on screen shows three clearly different things.
- Friendly fire is unchanged: a shot that reaches an ALPHA costs the penalty.
- **(call)** Names follow: rank 5 becomes "Red Ball Recycler", the Store tab "Blue Balls" becomes "Red Balls", and item descriptions say
  "red". Item ids (`recycler`, `fivespread`, ...) do not change, so saves still load.

### 7.2 Explosions

- **(the owner)** A destroyed blue ball explodes with fragments flying out.
- **(call)** Today's burst is small white shards. Fragments become chunks in the ball's own colour mixed with white, the count and size
  scale with the ball's radius, and they fly further. The big blue ball gives the largest burst. The shard pool (`SHARDS`, 480 today) may
  grow, within the performance limit in section 4.
- Reduced motion keeps a smaller burst, as today.

### 7.3 Enemy line-up

- **(the owner)** Stay: blue ball (BETA), hairy blue ball, splitter (with its three shards), TRAITOR.
- **(call)** Removed, because they are not on the owner's list: ZIGZAG and the 3 to 7 ball clusters. Their spawn rolls, telegraph tone, pay
  table rows, labels, README text and gate checks go with them.
- **(the owner)** New: the big blue ball, much larger than any ball today.
  **(call)** Type `big`, label `BIG BLUE BALL`, about twice the radius of today's largest ball (today 1.85), 70% of normal speed, takes
  many hits (start at 6, rising with level), worth 600 points and 6 Blue Bucks, first appears at level 6, costs one shield bar on contact
  like every other ball. It counts as a "big kill" for hit-stop and screen shove.

### 7.4 Pairs

- **(the owner)** Balls come in pairs.
- **(call)** Each spawn brings two balls of the same type side by side (about 4.5 units apart, centre to centre) that approach together.
  Both count toward the level quota, pay separately and score separately; there is no pair bonus. The spawn telegraph shows once per
  pair. Exceptions: the big blue ball arrives alone, and TRAITORS keep their own spawner. Splitter shards are not paired.
- **(call)** The quota stays `6 + 2 x level` balls, so the same number of balls arrive in half as many spawns; the gap between spawns is
  retuned so step 1 on Intermediate is no harder than today at the same level.
- **(call)** "No harder than today" is judged with the scripted player (section 8.3), which is therefore built first, in step 1. It is
  run ten times on each of the four tiers against `914bf1b` to record the baseline (level reached with the shield left unpinned).
  After step 1 the median level reached on Beginner and on Intermediate must be at least the baseline median. The Expert baseline is
  the yardstick for step 2.

### 7.5 Easier, visible upgrades

- **(the owner)** Easier to upgrade weapons and shields, with a clear visible difference.
- **(call)** Gun rank: every 25 kills, not 50. Fast Promotion makes it 22, then 20. A rank-up shows a banner with the new gun's name,
  plays a sound, and changes the shot look (7.1).
- **(call)** Level-clear perks get bigger steps, and each offer card shows the number before and after (for example "5.0 → 6.0 shots a
  second"):

  | Perk | Today | New |
  |---|---|---|
  | Hair Trigger | 12% faster | 20% faster |
  | Hollow Points | +1 damage | +1 damage (unchanged) |
  | Wide Bore | hit area +15% | hit area +25% |
  | Shield Cell | +1 bar | +1 bar (unchanged) |
  | Pulse Capacitor | +1 pulse | +1 pulse (unchanged) |
  | Punch-Through, Long Fuse | | unchanged |

- **(call)** Store prices are roughly halved and the weak tiers get stronger:

  | Item | Today | New |
  |---|---|---|
  | Trigger Tuning I–III | 150 / 400 / 900, +6% each | 75 / 200 / 450, +10% each |
  | Fast Promotion I–II | 600 / 1,500 | 300 / 750 |
  | Dense Rounds I–III | 250 / 700 / 1,600 | 125 / 350 / 800 |
  | Seeker Tips | 800, +10% | 400, +20% |
  | Shield Plating I–III | 300 / 900 / 2,000 | 150 / 450 / 1,000 |
  | Pulse Cell | 700 | 350 |
  | Five-Spread / Orbiter / Hive Ball / Sweaty Balls | 3,000 / 4,500 / 7,500 / 15,000 | 1,500 / 2,250 / 3,750 / 7,500 |

  Store cards show the current value and the value after buying. Items already owned stay owned; nothing is refunded.
- **(call)** Shield: the player can read their shield at a glance and sees it change. The shield is drawn in the view itself (not only
  the HUD bars): one segment per bar, a segment lights when a bar is gained and breaks when one is lost. Bars bought with Shield Plating
  look different from the base five. The builder picks the exact drawing; it must work on FX off and on touch screens.

## 8. Step 2: the campaign and difficulty

### 8.1 Forty levels and an ending

- **(the owner)** The game ends with a win. **(call)** Ten stages of four levels: 40 levels.
- Clearing level 40 skips the upgrade screen and shows a win screen: a "you won" title, score, difficulty, kills, accuracy and the Blue
  Bucks trade-in, with "Play again". It goes through the same run-end path as a loss (`gameover()` and `onRunEnd`), so the trade-in and
  best-score rules stay in one place.
- **(call)** A win pays a bonus of 500 Blue Bucks times the difficulty multiplier already used for the trade-in.
- **(call)** The save records which difficulties have been won, and the difficulty buttons show a mark for each.
- Until step 3 lands, levels 21 to 40 reuse the five existing stage looks in order.

### 8.2 Difficulty

- **(the owner)** Expert must be virtually impossible without a lot of practice. **(call)** The other tiers are set around that:

  | Tier | Intended experience |
  |---|---|
  | Beginner | For new players. Levels 1 to 20 play as they do today. |
  | Intermediate | Levels 1 to 20 play as they do today; winnable after several runs and some Store upgrades. |
  | Hard | About as hard as today's Expert, carried through to level 40. the owner's daughter should win it within a few tries. |
  | Expert | Clearly harder than today's Expert from the first level. She should not win it for a long time: it needs dodging, pulse timing and knowing each stage, not aim alone. |

- **(the owner)** His daughter nearly reaches level 40 on today's Expert, so the new Expert is tuned against that, not against a typical player.
- **(call)** Levers, per tier, with starting values for the builder to tune. Today's values in brackets.

  | Lever | Beginner | Intermediate | Hard | Expert |
  |---|---|---|---|---|
  | Speed multiplier (0.8 / 1 / 1.15 / 1.3) | 0.8 | 1 | 1.3 | 1.6 |
  | Top ball speed before the multiplier (72 for all) | 72 | 76 | 80 | 110 |
  | Shortest gap between pairs, seconds (0.2 x 2 for pairs) | 0.6 | 0.45 | 0.3 | 0.2 |
  | Balls on screen at once at level 40 (about 14 / 18 / 20 / 22) | 14 | 20 | 24 | 34 |
  | Big blue ball chance per spawn at level 40 | 6% | 10% | 15% | 25% |
  | Free shield bar at each new level (yes for all) | yes | yes | yes | levels 1–5 only |
  | Free pulse at each new level (yes for all) | yes | yes | yes | every 3rd level |

- **How it is checked.** The scripted player (section 8.3) is run ten times per case:

  | Case | Must hold |
  |---|---|
  | Beginner, no Store upgrades | wins at least 8 of 10 |
  | Intermediate, no Store upgrades | wins at most 5 of 10 and reaches level 25 in at least 8 of 10 |
  | Hard, no Store upgrades | median level reached is within 3 levels of the baseline median on today's Expert |
  | Expert, no Store upgrades | median level reached is at most half the baseline median on today's Expert |
  | Expert, every Store upgrade | never wins, and its median level reached is below the baseline median on today's Expert |

  The script is a stand-in: it never dodges, so it dies far earlier than the owner's daughter does. That is why the Hard and Expert marks
  are set relative to how the same script does on today's Expert. Whether the new Expert is "virtually impossible without practice"
  for her is proven only by her playing it; that check is the owner's.

### 8.3 The scripted player (built in step 1)

**(call)** A `qa/` script that opens the game in a visible Chrome window on the real GPU, in real time (not headless, not SwiftShader,
not virtual time), and plays a run. A prototype exists from the slowdown investigation and can be the starting point.

- **Aim and fire:** every fourth frame it points at the nearest live ball that is not an ALPHA and not a red-phase or warning-phase
  TRAITOR, and it holds fire the whole run. It does not hold fire for an ALPHA in the line, so it takes friendly-fire penalties.
- **Never** dodges, pulses or pauses. The shield is not pinned for difficulty runs (it is pinned for the frame-rate run in section 4).
- **Perk pick at each level clear:** the first offered card in this order: Shield Cell, Hair Trigger, Hollow Points, Wide Bore,
  Punch-Through, Pulse Capacitor, Long Fuse.
- **"Every Store upgrade"** means every tier of Trigger Tuning, Fast Promotion, Dense Rounds, Seeker Tips, Shield Plating and Pulse Cell,
  with the Recycler equipped.
- **Output per run:** level reached, win or loss, and per level the frame-gap percentiles and CPU cost per frame.
- A run only counts if the window kept focus and held at least 100 fps throughout; otherwise it is repeated.

## 9. Step 3: scenery

- **(the owner)** At least five more stages, the last with a line drawing of the White House in the background.
- **(call)** The five new stages, in order after Neon Megacity:

  | # | Levels | Name | Look |
  |---|---|---|---|
  | 6 | 21–24 | Asteroid Belt | grey and tan rocks tumble past the tunnel |
  | 7 | 25–28 | Crystal Cavern | green and teal crystals jut in from the walls |
  | 8 | 29–32 | Storm Front | violet-grey cloud walls with rain streaks |
  | 9 | 33–36 | Capital Skyline | sunset sky; line-drawn monument and dome on the horizon |
  | 10 | 37–40 | The White House | the White House line drawing, getting closer each level |

- Each new stage follows the existing pattern in REGION I: an entry in `STAGES` (palette, fog, light) that works on every FX tier, plus
  a richer set piece on FX high and ultra. No background is mostly blue or mostly red, so blue balls, red ALPHAS and red shots keep their
  contrast. Stage shaders are compiled behind the menu as today, so entering a stage does not stall a frame.
- **The White House. (the owner)** A rendering as a line drawing. **(call)**
  - Built in code as line geometry traced from `docs/superpowers/specs/assets/white-house-reference.png` (north front): the central
    pediment on four columns, the two wings with two rows of windows, the roof balustrade and chimneys, the flagpole and flag, the
    fountain, the hedge line and the lawn edge.
  - Light lines that glow under the bloom pass, on a dusk sky in the reference photo's pink and grey.
  - It sits far down the tunnel, centred on the vanishing point, and is drawn behind everything. Lines stay dim enough that balls
    spawning in front of it remain easy to see.
  - It is the finale, so it shows on every FX tier and on touch screens, not only high and ultra.
  - It is small at level 37 and larger each level through 40. The fountain's spray is animated; with reduced motion it is still.
  - The win screen keeps it in view behind the panel.

## 10. Left to the builder

- Exact colours, sizes, fragment counts, sounds and animation timings.
- The exact tuning values, provided the checks in 8.2 and the limits in section 4 hold.
- How the scripted player is packaged (a new `qa/` script next to `qa/perf-variants.js` is the obvious home).
- Which existing region each change lands in, and whether stages 6 to 10 share one sky shader or split it.

## 11. Not covered by any automated check

- Android: frame rate, touch play and the APK build with the new content.
- Play with sound on.
- Whether the difficulty feels right to a real player on each tier.

## 12. Implementation notes — 2026-11-19

See `qa/campaign-review.md` for actual measurements and deviations from the draft's designer-chosen thresholds. Expert pairs retain distinct approach lanes, arrive more frequently, and have increasing armour (`ceil(base HP × (3 + 0.22 × level))`). Big-ball chance starts at roughly half the Expert late-game rate when unlocked. Hard armour is `2 + 0.18 × level`; Intermediate armour starts after level 20 at `1 + 0.32 × (level − 20)`. Beginner armour is unchanged. These adjustments compensate for easier weapon upgrades. Step-specific implementation/review tasks are in `docs/superpowers/plans/2026-11-19-campaign-implementation.md`.
