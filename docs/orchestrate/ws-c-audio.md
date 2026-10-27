# Workstream C: audio space, proximity, danger, music (ws-c-audio)

**Status:** Implemented, structurally reviewed, `node qa/check.js` has no FAIL. Not listened to.

## Edits outside my region
None. All code is inside `// ==== REGION C ... END C ====`. CSS C and HTML C are unchanged (the Music button is created in `onInit`).

## What was built (all in REGION C)
- `onAudio`: builds `musicBus` (.55), `subBus` (→ boomBus), `cueBus`, `cueBoom` (→ boomBus), 4 layer gains, `arpFilter` (lowpass 1.2 kHz), `dangerFilter` (lowpass 20 kHz) and `outGate`. Wiring is `master → dangerFilter → outGate → compressor`.
- C1 `onPass`: bandpass noise 1400/radius → 300 Hz, pan `side*.3 → side` via `linearRampToValueAtTime`, plus a 520→260 Hz Doppler sine.
- C2 `postUpdate`: nearest live ball by `-z`. Tick rate 1.5…14 Hz and pitch 220…880 Hz, scheduled on the audio clock, max one tick per frame, panned by `panOf`. Silent when `intermission>0`, no enemies, mode≠playing or d>95.
- C3 `postRender` (raw dt): at `shield<=1` the filter ramps to 900 Hz over .4 s and a 55 Hz double-thump heartbeat plays every 1.1 s via `cueBoom → boomBus`. Both stop on recovery or any mode change.
- C4 `onSpawnSoon`: bass drop plus riser for clusters, hairy and splitter balls, panned by `cos(angle)`.
- C5 `onLunge`: hairy growl via `voice`; splitter triangle sweep plus noise click.
- C6 `onKill`: stinger at combo 3 (2 notes) and combo 5 (3-note arpeggio plus shimmer), rate-limited to one per .4 s.
- C7 music: 16th-note sequencer (lookahead .1 s) driven from `postRender`. Tempo is smoothed at ≤4 bpm/s. Layers L0–L3 fade over about 1.5 s. Warp riser on `onWarp`. Music button created in `onInit` before Pause. `record.music` is read from storage at load and persisted by `save()`.
- Sidechain: `onKill` and `onDamage` duck `musicBus` and `subBus` to 35% and recover with `setTargetAtTime`.

## Decisions
- **Duck level:** the spec says "to .35 then back to 1", but `musicBus` starts at .55. I duck relative (to .35× base) and return to base, so music never gets louder than its set level.
- **Upgrade mode:** the sequencer keeps running with L0 only at half level, like the intermission. Danger and proximity are off in upgrade mode.
- **Stop paths:** pause, game over and ready zero `cueBus`/`cueBoom` and fade the music layers to 0 in about .2 s. Sound off mutes `outGate` instantly, checked every `postRender`. The extra `outGate` node is mine and sits after `dangerFilter`. On toggling Sound back on mid-run, cues and music resume on the next frame.
- **Game-over sounds:** `silence()` leaves the death scream and damage boom alone, because they go through `master` and not my buses.
- **Whoosh pitch:** the start frequency is `1400 / max(.5, e.radius)`, so tiny balls do not get an extreme pitch.
- **Bass root:** it follows `ROOTS[(phrase + wave) % 4]` semitones above A2 (110 Hz), changing every 4 bars.
- **Combo for stingers:** only exact combo 3 and 5 trigger them.
- **Proximity:** balls already past the camera are ignored.

## Verified
- `node qa/check.js`: all PASS (syntax, regions, API, start, aim, pause/resume, sound toggle without throw, 0 page errors).

## Not verified (could not listen or drive audio)
- Whether the pan direction, whoosh, heartbeat or music sound right by ear.
- `onPass`, `onSpawnSoon` and `onLunge` depend on workstream B and were not exercised here.
- Node-count check via a wrapped `createOscillator`: audio internals are inside the IIFE closure, so no console handle exists. Not done.
- Music button layout on narrow screens (toolbar now has 4 buttons).

## Perf
Per-frame work: one loop over `enemies` (proximity) and one scheduler check. Nodes are allocated only for sounds actually played (each with `stop()`); persistent nodes are created once.

## Known issues / follow-ups
- A very short pause→resume (<.1 s) could expose the tail of cues scheduled just before the pause.
- Levels (bass line, hat, stab peaks) are estimates and need an ear pass.
