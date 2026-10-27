# ws-ad-camera — Workstreams A and D

## Workstream: A — Camera rig, kick, directional shake, hit-stop, breathing
Status: done
Edits outside my region:
- `effects()` declaration: `const ax=aim.x/width*2-1,ay=1-aim.y/height*2,bob=motion?Math.sin(state.elapsed*2.2)*.012:0;` → `const ax=aim.x/width*2-1,ay=1-aim.y/height*2;`
- `effects()` hand position: `-.72+bob*h.side+h.recoil*.03` → `-.72+h.recoil*.03`
Verified in browser (headless Chrome, real time, throwaway harness; Chrome DevTools MCP was locked):
- Reticle top-right gives yaw -0.103 / pitch 0.067; bottom-left gives 0.101 / -0.066 (the view turns toward the reticle).
- Aimed shot at a `blueballs.targets` position hit (first/second shot: the view is still easing, so the very first shot can land a few px off).
- Holding fire 5 s: max `rig.offset[2]` 0.021 (limit 0.08), returns to ~0 after release.
- Pulse: `timeScale` dips to 0.05.
- Reduced motion (`--force-prefers-reduced-motion`): yaw/pitch 0, offset 0, no kick/punch, aim still hits.
- `node qa/check.js`: no FAIL.
Not verified: directional shove direction on a left-side shield hit and big-kill hit-stop dip (no enemy hit/big kill occurred in the scripted window); friendly-fire impulse.
Perf: avg frame cost 0.6–0.8 ms in headless software GL (no before/after at level 3 measured).
Known issues / follow-ups:
- Shake impulse scale (velocity = magnitude × 6) is my choice to give ≤0.35 displacement.
- Pulse fovPunch (+4) is allowed up to 5; only shot additions are capped at 2.5.
- Pulse kills skip hit-stop (pulse sets its own) but still shove the view.
- Shared helper `applyLook()` applies yaw/pitch (+ damage pitch snap) for both look modes.

## Workstream: D — Fullscreen run, FOV, near dust, enemy light, mouse-look
Status: done (mouse-look untested live)
Edits outside my region:
- `baseFov` declaration: `handX=.78,baseFov=64;` → `handX=.78,baseFov=76;`
- Hand constants unchanged (math: `handX` scales with FOV/aspect, hands stay at ~62% of half-width; at 76° they sit slightly higher on screen).
Verified in browser:
- Header hidden during a run (`display:none`), arena fills viewport (1280×680, and 390×844), aim hit afterwards.
- Mouse-look button present ("Mouse look: off"), inserted before Pause.
- Phone-size run (390×844) started, aimed and hit; no console page errors via `qa/check.js`.
Not verified: pointer lock itself (headless needs a user gesture), Escape-to-pause, dust and enemy-light visuals (no screenshots taken), Fire/Pulse button layout on phone by eye.
Perf: dust is 260 segments with a per-frame buffer upload in `preRender`; avg frame cost stayed ~0.6–0.8 ms headless.
Known issues / follow-ups:
- Decisions: enemy light is a child of the scene (sits on the ball); dust is in the scene offset by camera x/y, uses raw dt × `timeScale`.
- While locked, a capture-phase window listener swallows `pointerdown`/`pointermove` and fires from screen center, so the existing handlers' stale clientX is never used (no extra shot on lock click is needed, but the lock-acquiring click also fires one via the existing handler).
- After resume from pause, mouse-look needs one click on the arena to relock.
- Arrow-key aim is overridden by the centered reticle while locked.
- `resize()` re-centers the aim whenever the header toggles (existing behavior).
