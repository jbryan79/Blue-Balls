# ws-e-postfx — Workstream E: hand-written post-process pass

```
Workstream: E — Post-process pass (bloom, chromatic aberration, radial warp blur, directional damage vignette)
Status: done
Edits outside my region: none (only REGION E JS and CSS E; HTML E unused — the FX button is created in onInit)
```

## What I did
All code is in `index.html` `// ==== REGION E` and `/* ==== CSS E ==== */`.

- **E1 targets.** `sceneRT` = drawing-buffer size, `samples:4`, `HalfFloatType` when `capabilities.isWebGL2 && extensions.has('EXT_color_buffer_float')`, else `UnsignedByteType`. `brightRT/blurA/blurB` at 1/4 res (1/8 on `low`), `LinearFilter`, no depth. Targets follow `renderer.getDrawingBufferSize()`; they are rebuilt in `on('onResize')` and lazily whenever the buffer size changes (which also catches pixel-ratio changes by another region). `setSize` frees the old GL storage.
- **E2 passes.** One full-screen triangle, one `OrthographicCamera(-1,1,1,-1,0,1)`, one `Mesh` whose `ShaderMaterial` is swapped (`depthTest/depthWrite:false`, `frustumCulled=false`). Scene → `sceneRT` → bright extract (4-tap box downsample, soft knee, `max(0,luma−.78)*1.6`) → 9-tap Gaussian H→`blurA`, V→`blurB`, plus a second pair at double step on `high` → composite to screen.
  - The composite has all the spec uniforms (`tScene, tBloom, uBloom=.9, uAberration, uRadial, uDamage, uDamageDir, uLowShield, uTime, uResolution, uGrain`), plus `uVignette, uShade, uDanger`, whose colours come from `colorOf(token('bg'|'danger'))`.
  - **Radial blur:** 8 taps toward the centre, step `uRadial*.08*dist`, `uRadial = warp`. A per-pixel jitter on the start tap removes visible ghost copies.
  - **Chromatic aberration:** R/B split as specified; `uAberration = clamp(|rig.offset|*2 + damageFlash*3 + warp*.6, 0, 1)`.
  - **Vignette:** a shader copy of the DOM `#vignette` gradient (46%→100% ellipse, bg at 88%, opacity `.6+warp*.4`). The DOM layer is hidden through `.arena.post-fx #vignette{opacity:0!important}` while the pass is active.
  - **Damage tint:** `token('danger')` tint weighted by `smoothstep(.2,1,dot(dir,uDamageDir)*.5+.5)` and an edge mask. `uDamage` is set to 1 in `onDamage` and decays to 0 over .6 s. `uDamageDir` is the hitting ball's camera-space x/y, normalized (the same screen direction as `project()`, but stable for a ball already at the near plane); default (−1,0).
  - **Low shield:** when `state.shield<=1` during play, an all-around floor `uLowShield = .25+.1*sin(t*5)` (constant .25 under reduced motion). It is a separate uniform rather than a floor on `uDamage`, so the pulse surrounds the screen instead of following the last hit's side.
  - **Grain:** `(rand−.5)*.025`, `high` only.
  - **Reduced motion:** no aberration, no radial blur, no grain; bloom and the static vignette stay.
- **Fallback.**
  - The first frame after each (re)build drains `gl.getError()`, checks `checkFramebufferStatus`, checks `gl.getError()` after the composite, and checks that each pass program is linked (`properties.get(mat).currentProgram.diagnostics.runnable`).
  - Any of those, or any exception in `postProcessRender`, triggers the fallback. A half-float failure first gets one silent retry with 8-bit targets. A second failure sets `render` back to direct, calls `setRenderTarget(null)`, removes `post-fx` (so the DOM vignette returns), restores the background damage colour, disables the FX button ("Graphics effects unavailable on this device"), logs one `console.warn`, and redraws the frame directly.
  - `webglcontextrestored` drops the targets so they are rebuilt and re-checked on the next frame.
- **E3 tiers.**
  - `record.quality` is read from the save in-region (default `coarse.matches?'low':'high'`).
  - The toolbar button `#fx-tier` ("FX: high", with an `aria-label` that names the current and next tier) is inserted before Pause and cycles high→low→off by `emit('onQuality',next)`. The `onQuality` listener applies the tier and persists it with `save()`, so the debug API's `setQuality` goes through the same path.
  - `low` = 1/8-res bloom, one blur pair, no radial blur, no grain. `off` = direct render with the `post-fx` class removed.
  - **Auto-degrade:** in `postRender`, at most once a second, the average of `perf.last` > 14 ms steps the tier down once per level. The allowance resets on `onLevel` and when a new run starts. It never fires in the first 2 s of a run, while `document.hidden`, or outside play. It emits `onQuality(tier,'auto')`, which is **not** persisted to `record.quality` (a transient spike shouldn't permanently lower the player's choice), and calls `notify('Graphics lowered for smoothness',1.2)`.
  - I don't emit `onQuality` at init. Other regions should read `record.quality` for the starting tier.

## E4 decision: neutralize
While the pass is active, `backgroundColor.damage` is set to a copy of `backgroundColor.base`, so the `scene.background` lerp in `effects()` adds no tint and the shader's directional vignette is the only damage tint. When the pass is off, broken or falls back, `backgroundColor.damage` is restored to `colorOf(token('danger'))`. No flag is needed; `effects()` is untouched.

## Colour-space decision (important for the merge)
The spec suggested rendering the scene linear and converting in the composite. I measured that: it made the start screen **+54% brighter** than `FX: off`. Inside a render target three blends in linear space, and this scene is mostly faint additive layers over a near-black background; on top of that, the tube's hand-written `ShaderMaterial` skips the colour-space conversion.

To match the canvas I flag the scene target `isXRRenderTarget=true` with `texture.colorSpace=SRGBColorSpace`. In r186 that flag is read in exactly 7 places:
- output colour space (3)
- tone mapping (2): it behaves like the canvas, NoToneMapping today
- linear-transfer storage format (1)
- the WebXR manager setting it (1)

So every material encodes and blends exactly as on the canvas, at half-float precision. The bloom chain linearizes (clipping at 1 like the canvas) before the .78 threshold and adds the bloom back in linear space. This relies on a three internal; if three is ever upgraded, re-check those uses (`grep -o '.\{90\}isXRRenderTarget' vendor/three.min.js`).

## How I verified it
- `node qa/check.js` passes every line, with no console errors. The harness reports "draw calls 1" (the composite), so the pass runs in headless SwiftShader without falling back.
- **Browser** (Chrome via the Claude-in-Chrome extension, served from this worktree with `python -m http.server 8795`):
  - **Exposure, start screen, centre crop** (inside the vignette radius): post 35.5 vs direct 33.5 mean luma (+6%; with bloom zeroed, 33.6 vs 33.5). Full frame: 26.8 vs 27.3 (−2%), with the vignette baked into the post frame.
  - **Bugs found and fixed along the way:**
    - NaN texels from some scene shader showed up as dark rectangles after the separable blur. The canvas writes them as 0, which hid them before.
    - Stacked additive stars reach ~4.0 in the half-float target and bloomed into blocks.
  - **Bloom:** soft halos on the balls, no blocks, no banding seen.
  - **Damage from the left** (uniforms driven directly): left-edge red−blue +24 vs −19 baseline; right edge unchanged.
  - **Low shield:** an even tint on both edges.
  - **Warp** (uRadial=1, aberration .6): smooth radial streaking after adding the jitter.
  - **Resize:** pinned `#arena` to 1699×956 CSS px; the targets followed to 1920×1079 with no stretching.
  - **Tier cycle:** high→low→off→high; the class toggles and the label/aria update.
  - **Context loss/restore** (`WEBGL_lose_context`): the game's existing error box shows; after restore the pass rebuilds with no GL error.
  - **Forced shader failure:** the fallback engages, one `console.warn`, DOM vignette back, button disabled. three's own shader-error `console.error` still prints; it can't be avoided without overriding the global `renderer.debug.onShaderError`.
- Temporary debug handles I used (`window.__fx`, `window.__fxr`) were removed before commit.

## Perf (desktop, Chrome, 1920×1079 drawing buffer, start screen)
rAF was throttled in the automation window (about 1 fps), so `blueballs.perf.avgMs` there wasn't meaningful. Instead I timed synchronous renders through the game's own `directRender`/`postProcessRender`, each followed by a 1-px `readPixels` to wait for the GPU. Median of 3 rounds × 60 renders:

| tier | ms/frame (render + GPU sync) | added vs off |
|---|---|---|
| off | 1.13 | — |
| high | 1.57 | +0.44 (budget 2.5) |
| low | 1.50 | +0.37 (budget 1.2) |

At 3441×1237 (2× the 1080p area): off 0.97, high 2.4, low 2.45. Most of the cost is the full-res MSAA resolve and composite, so `low` saves little on a desktop GPU; its savings matter on mobile fill rate.

## Not verified
- **Real in-game shield hit / warp / one-bar pulse during play.** G's debug API isn't on this branch, so I drove the composite uniforms directly. The hook wiring (`onDamage` → direction and decay, `warp`/`rig.offset`/`damageFlash` → uniforms in `preRender`) was code-reviewed but not watched live.
- **Auto-degrade trigger and `prefers-reduced-motion` emulation.** Not exercised in the browser (logic reviewed only).
- **Mobile/coarse default `low`.** Not tested in device emulation.
- **`blueballs.debug.contextLoss()`.** G isn't merged; tested with `WEBGL_lose_context` directly.

## Known issues / follow-ups
- The `isXRRenderTarget` colour-space approach depends on a three internal (see above).
- Some scene shader emits NaN pixels (747 components in a 40%-centre crop of the start screen). They are harmless on the canvas and now sanitized in the bloom and radial passes, but the source is worth finding.
- Bloom is deliberately restrained because it is clipped at canvas white. Raise `uBloom` or lower the threshold if a stronger glow is wanted.
- After re-merge, other regions that change pixel ratio or tone mapping are handled automatically (targets follow the drawing buffer; tone mapping applies in the target as it does on the canvas).
