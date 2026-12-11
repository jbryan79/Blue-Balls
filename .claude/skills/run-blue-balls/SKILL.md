---
name: run-blue-balls
description: Run, launch, play, drive, screenshot, smoke-test or package BLUE BALLS (the single-file Three.js shooter in index.html). Use to start the game in headless Chrome, click Start, fire at BETAs, press keys, read game state, take screenshots (desktop or mobile), check the packed dist/Blue Balls.html, or run the qa/check.js gate.
---

# Run BLUE BALLS

A static web game: `index.html` plus `vendor/three.min.js`, with no build step and no npm dependencies. The agent path is
`driver.mjs`. It serves the repo over http, opens the game in Chrome over the DevTools protocol (headless SwiftShader by
default), and runs commands with real mouse and keyboard input. Paths below are relative to the repo root.

## Prerequisites

- Node 22+ (it uses the global `WebSocket`; verified on v24.14.0) and Google Chrome. The driver finds Chrome in the standard
  Windows, Linux and macOS install paths. Set `CHROME=<path>` to override.
- Python 3, only for `pack.py`.

## Run (agent path)

Each argument is one command, and they run in order. Quote any command that has spaces:

```bash
node .claude/skills/run-blue-balls/driver.mjs "shot 01-menu" state "start beginner" "wait 2500" "fire 600" "fire 600" state "shot 02-run" "key p" state "shot 03-paused"
```

Output: one `ready:` line, then one JSON line per `state` call, `fire:` lines and `shot:` paths. Screenshots go to
`.claude/skills/run-blue-balls/shots/<name>.png` (gitignored), so open them and look at them. The exit code is 1 if the page logged an
uncaught exception or `console.error`, or if a command threw.

| Command | Does |
|---|---|
| `start [beginner\|intermediate\|hard\|expert]` | sets the difficulty (optional) and clicks `#start-run`, then waits for `mode === 'playing'` |
| `click <id>` | real mouse click at the centre of a DOM element. Throws if it is hidden or disabled. Ids include `pause`, `pulse`, `gun`, `exit-run`, `resume-run` and `open-settings`; `sound`, `music` and `fx-tier` are in the settings list, which is only visible on the pause menu or after `click open-settings` |
| `script <file>` | evaluates a JS file in the page (awaited) and prints its result as JSON. Scene scripts live in `qa/drive/`: `crowd.js`, `late.js` (level 22, fixed seed), `win.js` (victory screen), `train.js` (first-run training), `autoplay.js` (a 150 s naive player; it reports each boss fight in game seconds), `boss.js` (brings in the boss of `window.bossLevel`, default 5), `bossdps.js` (shoots only the boss for 20 s and logs its health), `vp-stage.js` (four parked balls on stage `window.vpStage`, for look screenshots), `vp-perf.js` (frozen level-22 scene; prints whole-frame draw calls, triangles and read-back frame time at `window.vpTier` = off, low or high), `vp-contrast.js` (the gate's background-contrast table in about a minute; run after `start intermediate`) |
| `fire [ms]` | aims at the nearest on-screen non-ALPHA target and holds the left mouse button |
| `key <k> [ms]` | holds a key: `Space`, `Escape`, `Enter`, `Tab`, arrows, or one letter (`w a s d e p`) |
| `wait <ms>`, `state`, `eval <js>`, `shot [name]`, `quit` | `eval` is awaited and prints JSON |

Options: `--dist` loads the packed `dist/Blue Balls.html`, `--mobile` uses a 390x844 touch viewport (FX defaults to low and the Fire
button appears), `--headed` shows a window, `--gpu` uses the real GPU instead of SwiftShader, and `--repl` reads more commands from
stdin after the argv ones:

```bash
printf 'start hard\nwait 1500\nkey Space 800\nkey a 400\nstate\neval blueballs.debug.setRank(5), blueballs.weaponRank\nquit\n' | node .claude/skills/run-blue-balls/driver.mjs --repl
```

In REPL mode a bad command prints `error: ...` and keeps going. The page always loads with `?debug`, so `eval` can reach
`blueballs.debug.*`: `spawn`, `setRank`, `setShield`, `grant`, `setOwned`, `equip`, `setStage`, `setQuality`, `warp`, `variants.arena()`,
`rankUp()` (shows the weapon-upgrade banner), `damage()` (a shield hit), `measure(on)` / `clearField(on)` / `frameInfo` (fair measurements)
and the rest. The full list is under "QA and debugging" in `README.md`.

## Package (what gets shared)

```bash
python pack.py
node .claude/skills/run-blue-balls/driver.mjs --dist "start" "wait 2000" "fire 500" state "shot 04-dist"
```

`pack.py` inlines Three.js and strips comments, producing `dist/Blue Balls.html` (about 1050 KB) and `dist/Blue-Balls.zip` (about 292 KB).
**dist/ is not rebuilt automatically**, so rerun `pack.py` after any `index.html` change before sharing. The Android APK (`python
build-android.py`) needs the JDK and Android SDK and was not run for this skill.

## Test

```bash
node qa/check.js              # full gate: syntax, region markers, API getters, headless gameplay harness (~275 PASS, 0 FAIL, about 5 min)
node qa/check.js --no-browser # static checks only, a few seconds
```

## Run (human path)

Double-click `index.html` or `dist/Blue Balls.html`. No server is needed for play.

## npm shortcuts

`package.json` (dev-only, no dependencies) wraps the same tools, for shells that only allow `npm run`:

```bash
npm run check            # node qa/check.js
npm run check:reduced    # the gate with --force-prefers-reduced-motion
npm run check:phone      # the gate in a 390x844 window
npm run drive -- --mobile "start beginner" "wait 2500" "fire 700" "shot run"   # the driver; everything after -- goes to it
npm run pack             # python pack.py
npm run build:android    # python build-android.py
```

## Gotchas

- **The Pit Stop opens after levels 4, 8, … 36** and keeps the game in upgrade mode until Continue. A script that clears one of those levels
  must also press Continue (`click shop-continue`, or `eval blueballs.debug.shop.close()`). `eval blueballs.debug.shop.open(2)` opens it on any level.

- **`?debug` pages skip the first-run training.** The driver and the gate always load `?debug`, so `start` goes straight to level 1. To see
  the training, run `"script qa/drive/train.js"` (it arms it and presses Play) or `eval blueballs.debug.training.arm(true)` then `click start-run`.
- **Headless real time is slower than game time.** SwiftShader can run the game at a fraction of real speed in a busy scene, so time
  fights with `blueballs.debug.elapsed` (game seconds), not the wall clock. `autoplay.js` reports both.
- **The phone layout needs a touch device.** `--mobile` gives one. On a desktop page, `eval blueballs.debug.setTouchUi(true)` forces it.

- **Use the driver for real-time behaviour, not `qa/check.js`.** The gate runs Chrome with `--virtual-time-budget`, so `performance.now()`
  is frozen inside `qa/harness.html`. Frame timing and anything that "waits 2 s" belong in the driver or `qa/perf-variants.js`.
- **Serve over http.** The driver and the QA scripts serve the repo themselves. Under `file://`, Chrome treats the harness iframe as
  cross-origin. Plain `file://` play is fine.
- **SwiftShader numbers are not player numbers.** Headless reads about 25 fps at FX high on a fast PC. Don't treat that as a perf
  regression. `ultra` only appears with a hardware WebGL2 renderer (`--gpu --headed`).
- **`?debug` shows the perf box** (top-left stats) in every screenshot. That's expected, not a UI bug.
- **The viewport is smaller than `--window-size`.** Desktop screenshots come out about 1284x665, not 1300x760. Use `blueballs.targets` x/y
  (arena-relative) plus the `#arena` rect, which `fire` already does, instead of hard-coded pixels.
- **Hold-to-fire is not a fast auto-fire at rank 0.** `fire 600` usually lands 1–2 shots and `key Space 800` about 3. Use
  `eval blueballs.debug.setRank(5)` to test max-rank weapons.
- **`fire` skips ALPHAs** (red, -150 points) but will fire at TRAITORs. When the field is empty between waves it prints
  `fire: no on-screen enemy` and does nothing.
- **The start overlay scrolls** at 665 px tall, and `#start-run` sits at the bottom edge. `click` still hits it because it uses the
  element's live rect.

## Troubleshooting

- `Chrome not found (set CHROME=<path>)` (the driver checks for this; not hit here): set `CHROME` to the full path of the executable.
- `error: no element #nope` (REPL) / `driver: #pause is disabled` (argv, exit 1): the id is wrong, or the button is disabled outside a
  run. Run `start` first.
