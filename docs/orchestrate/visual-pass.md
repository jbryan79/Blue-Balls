# Visual pass: work record

Date: 2026-12-10. Branch: `main` (local commits only, nothing pushed). Done in the orchestrator pane as one task, because all four
areas live in `index.html` and the plan red team limit was reached before a plan could be posted. No independent reviewer read the
diff; the final red team is the only outside look.

Request, in four parts: (A) tunnel and atmosphere in the cover's cobalt and cyan with stronger depth, lit rings and subtle
reflections, stages keeping their character; (B) richer standard balls with highlights, surface detail and a blue rim, variants still
recognisable at once; (C) better shading, materials and firing effects on the first-person hands and weapons; (D) the menu's
typography, blue borders and restrained glow on the HUD, with satisfying hit, shield and upgrade feedback that leaves targets and
aiming clear.

Cover reference: the menu art the user pointed to on `D:` (read once for its palette; nothing was built from or written to `D:`).
Palette taken from it: void `#040a18`, navy `#071634`, cobalt `#1657ff`, electric `#39c8ff`, ice `#bfe9ff`.

## What changed

| Area | Change | Where |
|---|---|---|
| A | Cover palette tokens; Deep Space (stage 0) uses them. Tunnel lines fade with distance. The 13 rings are strip lights (thin core, soft halo, dim far away), still 13 draw calls and one material, tinted per stage. Ring light spills on the wall and streaks along the floor. | `:root`, `STAGES[0]`, tube and ring shaders, `stagePalette` |
| B | Gloss map and ring-light reflections in the studio; a rim glow in the ball material itself (`ballSkin`), kept by paint copies. Standard rim follows the stage ring colour. Stinky, shitty, swollen and brown have a rim and sheen of their own. | `makeBallLook`, `ballSkin`, REGION K |
| C | Shaded skin, sleeve, shirt cuff and cufflink; chamfered blued-steel guns, lit front sight, laser halo. Edge glow in the stage's ring colour (`rimLit`), flaring with each shot. Muzzle flash is a streak venting away from the sight, with a smoke wisp on FX high. Studio reflections on hands and guns on FX high and ultra only (`gearShine`). | `buildHand`, `buildGear`, `setGear`, `effects`, `rimLit`, `gearShine` |
| D | HUD panels, buttons, cards and overlays share the menu's navy fill, blue border, small tracked labels and soft glow. Hit marker (4 ticks, gold on a kill). Shield cell and arc segment break, red edge pulse; blue "held" blink. Upgrade banner, weapon-line highlight and gun glint. All plain state changes with Flashes: Reduced or reduced motion. | CSS F, `#reticle`, `#hurt-edge`, `#rank-banner`, REGION F feedback block, hook `onGrace` |
| Tools | `debug.measure`, `clearField`, `samplePixels` (frozen), `frameInfo`, `rankUp`, `tunnelLook`, `lookOf`, `gearLook`, `muzzle`, `feedbackNow`; driver scripts `vp-stage`, `vp-perf`, `vp-contrast`. | REGION F, G, M, `qa/drive/` |

## Criteria and evidence

Gate lines are from `npm run check` on the final code (275 PASS, 0 FAIL; also `check:reduced` and `check:phone`, 0 FAIL each).

| Criterion | Result | Evidence |
|---|---|---|
| A1 cover palette in the run | met | gate "tunnel: ... stage 0 uses the cover palette (void #040a18, rings #39c8ff, ball rim #39c8ff)"; `vp-after-stage0.png` |
| A2 rings read as lights, at most 13 ring draw calls | met | gate "13 ring lights share one material and shape"; screenshots |
| A3/A4 depth, wall spill and floor streaks | met by eye | `vp-after-stage0.png`, `vp-after-rank0.png` |
| A5 ten stages keep their character | met | gate "on all ten stages the ring lights and the rim light take the stage's ring colour (10 distinct colours)"; `vp-after-stage0..9.png` |
| A6 frozen contrast check | met | gate "contrast: the background stays clear of ball blue and shot red ... on all ten stages, FX off and high"; see the note below |
| B1 richer standard ball, blue rim | met by eye | `vp-after-lineup.png`, `vp-after-stage0.png` |
| B2 own-bodied types keep their own rim/sheen | met | gate "balls: beta, hairy, splitter and big share the standard rim #39c8ff; stinky #8fd94f, shitty #b07a48, swollen #ff8fb4 and brown #f0a264 each keep a rim and sheen of their own" |
| B3 variants recognisable at once | met by eye | `vp-after-lineup.png` |
| B4 rim costs no draw call and survives paint | met | gate "a standard ball painted by hits keeps its rim (paint copy true, rim #39c8ff, rim shader true)" |
| C1 hands and sleeves shaded, cool edge | met by eye | `vp-after-rank0.png`, `vp-after-rank5.png` |
| C2 hand and gun materials lit, reflecting | met on FX high and ultra; **changed on FX low and off** (see deviations) | gate "hands: on FX high all 13 hand and gun materials are lit and reflect the studio ..."; "on FX off the 11 lit hand and gun materials skip the studio reflections, and get them back on FX high" |
| C3 muzzle flash short, scaled when calm, clear of the sight | met | gate "muzzle flash: ... finger guns gap 172 px, strength 0.70 -> 0.17 in 80 ms ... machine guns gap 96 px ... laser gap 153 px", and each flash is narrower and its glow weaker with Flashes: Reduced |
| C4 all hand and gun materials in the faded sets | met | gate "0 meshes outside the faded set" |
| C5 firing effects | met by eye | `vp-after-firing.png`, `vp-after-laser.png` |
| D1 shared HUD look | met by eye | `vp-after-menu.png`, `vp-after-pause.png`, `vp-after-rank0.png` |
| D2 hit marker inside the 48 px sight, at most 150 ms | met | gate "hit marker: a hit blinks the marker, a kill blinks the gold one, both gone within 150 ms; the sight is still 48 px" |
| D3 shield break and held feedback | met | gate "shield: a lost bar breaks its cell and arc segment with a red edge pulse that ends in 0.5 s; a held hit blinks the remaining bars with a blue edge instead" |
| D4 upgrade banner away from the middle, gone in 1.6 s | met | gate "upgrade: the banner names the new gun (\"Dual Machine Guns\"), sits outside the middle 240 px square (1066,146,1256,204) and is gone inside 1.6 s" |
| D5 nothing new near the reticle, text contrast | partly checked | banner and flash distances are gated; HUD text contrast of 4.5:1 was judged by eye only (white and ice text on navy), not measured |
| D6 reduced flashes and reduced motion | met | gate "shield: with reduced flashes the break and the edge pulse are shown as plain state changes"; `check:reduced` 0 FAIL |
| D7 phone banner clear of every control | met | gate "phone: at 320x568 and 390x844, right- and left-handed, the upgrade banner is one line clear of every control, HUD block, shield cell, the tip card and the middle 160 px"; `vp-after-m-run.png`, `vp-after-m-run-left.png` |
| G5 performance limits | met | tables below; gate "perf: whole-frame draw calls are counted on every pass (FX off 114, FX high 120)" and "cycling all ten stages leaves GPU geometries/textures unchanged" |
| G7 packed build | met | `npm run pack` (1050 KB, zip 292 KB); `npm run drive -- --dist "start" "wait 2000" "fire 500" state` exit 0, one shot, one hit |
| G9 docs | done | `README.md`, `qa/smoke.md`, `.claude/skills/run-blue-balls/SKILL.md` |

## A6 contrast: a note on what the check sees

The check compares 80 numbers (2 tiers x 10 stages x 2 squares x 2 reference colours) with floors taken from three runs on the
untouched visuals. On the final code all 80 are at or above their floors. The two tightest are FX high, stage 3, wall against shot red
(154.9, floor 148.1) and FX high, stage 1, wall against ball blue (179.6, floor 165.0).

Two things found on the way:

1. A scene-wide rim light also lit the stage scenery (rocks, crystals) in the ring colour and pushed the background towards ball blue.
   The check caught it. The light was removed; the edge on hands and guns is now drawn by their own materials.
2. The frozen scene is not fully frozen: the stars and rocks keep the distance travelled over the whole session, and some sky shaders
   run on absolute time. When the new checks ran before the contrast check, two values fell below their floors (stage 1 wall against
   ball blue 154 and 162; stage 3 wall against shot red 134) although the visuals were the same. The new checks now run after it, so
   the contrast check measures the same scene the floors were taken from. What this means: the floors hold for that one arrangement of
   stars and rocks. At other arrangements the new visuals have read up to 14 below a floor, and the old visuals were never measured at
   other arrangements, so whether that is a change is not known.

## B2: ball rims

| Type | Body | Rim | Notes |
|---|---|---|---|
| beta, hairy, splitter, big, bosses | standard | `#39c8ff`, tinted by the stage ring colour | shared material, rim kept by paint copies |
| stinky | own | `#8fd94f` | green |
| shitty | own | `#b07a48` | brown, brown sheen |
| swollen | own | `#ff8fb4` | pink |
| brown | own | `#f0a264` | tan sheen, weak rim |

## G5: performance (headless Chrome, SwiftShader, frozen level-22 scene, 20 parked balls, pixel ratio 1, not degraded)

`npm run drive -- "start hard" "eval window.vpTier='<tier>'" "script qa/drive/vp-perf.js"`, two runs each. Frame time is the median
batch, with a pixel read-back per frame. SwiftShader is software rendering: these compare before and after on this machine and say
nothing about a player's frame rate.

| Scene | Before | After | Limit | Result |
|---|---|---|---|---|
| FX high: draw calls | 173 | 181 | 185 | ok |
| FX high: triangles | 95,879 | 81,023 | 143,818 | ok |
| FX high: frame ms | 152.3, 150.1 | 160.2, 167.1 (108%) | 115% | ok |
| FX off: draw calls | 166 | 174 | 178 | ok |
| FX off: frame ms | 58.8, 55.3 | 57.0, 58.0 (101%) | 115% | ok |
| Phone, FX low: draw calls | 168 | 174 to 176 | 180 | ok |
| Phone, FX low: frame ms | 29.6, 33.9 | 30.6, 32.4 (99%) | 115% | ok |

On the way: with two point lights for the hand edge and the muzzle flash, FX off was 119% and phone FX low 126%. Removing the lights
recovered about 7%; studio reflections on the hands and guns cost the other 12% on the low tiers, so they are now an FX high and ultra
feature. `npm run perf:variants` after: CPU 1.92 to 2.36 ms, 6.6 to 7.0 fps (before 1.73 to 2.17 ms, 6.8 to 7.4 fps).

## Deviations from the criteria

- **C2 on FX low and off.** The criterion asked for studio reflections on every hand and gun material. They are on for FX high and
  ultra only. On FX low and off the same materials stay lit and keep the edge glow but skip reflections, and metals are made less
  mirror-like. Reason: the G5 frame-time limit. Phones default to FX low, so phone players do not see the reflections.
- **Gun glint on upgrade** is a reflection boost, so it only shows on FX high and ultra. The banner and weapon-line highlight show on
  every tier.
- **The cover image is not embedded** in the game; only its palette is used.
- **Commits** were made with `git commit -m` because the pane's command guard refuses `-F`.
- **Work is on `main`**: the guard refuses creating a branch or worktree.

## VERIFIED

- `npm run check`: 275 PASS, 0 FAIL, "console: no page errors" (final code).
- `npm run check:reduced`: 0 FAIL (contrast skipped under reduced motion by design). `npm run check:phone`: 0 FAIL.
- Every gate line quoted in the criteria table.
- Performance tables above (`qa/drive/vp-perf.js`, two runs each, before and after).
- `npm run pack` and the `--dist` driver smoke: exit 0.
- Screenshots of the final code looked at: rank 2 on FX high and FX off, firing at ranks 2 and 5, laser, stage 5, lineup, late level,
  boss, shield hit, phone run with the banner. Looked at on earlier builds of this pass (the HUD styles did not change after): menu,
  pause, rank-up banner on desktop, stages 0, 3 and 7. The other after-shots (`vp-after-*`, in the gitignored shots folder) were
  captured without a page error but not each opened.

## NOT VERIFIED

- Anything on a real GPU or a real phone: frame rate, FX auto-degrade behaviour, the ultra tier, and how the look reads on a real
  display. All checks ran in headless Chrome on software rendering.
- HUD text contrast of 4.5:1 (judged by eye).
- Contrast at star and rock arrangements other than the baseline one (see the A6 note).
- The feel of the feedback in live play (timing, whether the hit marker and edge pulse are satisfying), and audio.
- The Android APK was not rebuilt.
- README screenshots in `docs/media/` predate this pass and were not retaken.
