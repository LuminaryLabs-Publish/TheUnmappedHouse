# Fixed resolution in The Unmapped House

[Game](https://luminarylabs-publish.github.io/TheUnmappedHouse/) · [Results](evidence/sharp-summary.json) · [Production record](spine.jsonl) · [Previous build](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/tree/2ed7d19d10bc244212da7bd06772b57faf1b25b3)

The main view keeps the pixel dimensions it selects at startup. Walking, turning, gliding, slow frames and opening a new room keep the same rendering quality. The viewport can still change how the image fits on screen. Reloading the page selects a fresh size.

## Rendering

- [Display](display.js) sets the target size once. The hardware path keeps the existing desktop width of 1280–1920 pixels, rounded up to multiples of 16 within that range. Narrow windows and software WebGL start at 960. The WASM-only fallback starts at 640. All use 16:9.
- [Rasterizer](raster.js) shares mesh buffers across cells, updates only moving instances and tracks shadow changes separately for each house. In the opening scene, 613 geometry uploads serve 1,583 batches. The main shader can reject hidden fragments early. Only the view behind a doorway needs entrance clipping.
- [Doorways](portal.js) use a second buffer at the main view's resolution. The scissor rectangle limits shading to pixels visible through the opening, with extra room for edge filtering. It expands to full coverage when the entrance crosses the eye plane.
- [Shader assembly](fidelity.py) expands explicit includes in [the room shader](room.glsl). Keep changes to the display loop and rasterizer in their JavaScript sources. The standalone game uses the existing pinned Nexus (Monarch) Engine 0.0.9 development revision.

## What changed in the sandbox

Chromium ran WebGL 2 through ANGLE SwiftShader. Both builds rendered the same 14 camera positions twice at 960 × 540. Each measurement includes browser scheduling and a synchronized pixel read. The medians and 95th percentiles below use the last 12 frames of each trial, 24 samples per build per scene.

| View | Previous median | Current median | Reduction | Previous p95 | Current p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Bedroom | 652 ms | 531.5 ms | 18.5% | 1,062 ms | 701 ms |
| Room 011 | 464.5 ms | 372.5 ms | 19.8% | 907 ms | 479 ms |

[First pair before](evidence/sharp-before.json) · [After](evidence/sharp-after.json) · [Second pair before](evidence/sharp-repeat-before.json) · [After](evidence/sharp-repeat-after.json)

**Movement still costs more than the old low-resolution mode.** In the separate eight-frame keyboard test, the old build dropped to 480 × 270 during motion. The fixed view draws four times as many pixels. Median intervals excluding the first frame rose from 300 to 636 ms in the bedroom and from 98 to 315 ms in Room 011. The sandbox missed both frame-rate goals. Physical desktop and phone GPU performance remains unmeasured.

[Keyboard turns before](evidence/fixed-before-isolated.json) · [After](evidence/sharp-input-isolated.json)

## Regression coverage

- [Live movement](evidence/sharp-motion.json) kept the same drawing buffer and lighting profile across 52 observations at two viewport sizes. Keyboard turns, layout changes and WebGL restoration passed. [Walking](evidence/sharp-controls.json) covered a mid-shrink reversal, entering the hall, reloading and looking back.
- [Twelve matched views](evidence/sharp-views.json) had zero decoded screenshot differences at their original capture settings. The raw canvas PNGs also matched at the start and end of both timing routes. [Four doorway views](evidence/sharp-portal.json) matched the fully shaded reference with and without the scissor rectangle.
- All 500 atlas images matched the [previous atlas](evidence/visual-rooms.json) by file hash. The separate inspection camera uses 224 × 126 pixels and one view per room. [Campaign logic](evidence/sharp-route.json) checked all 499 connections. [10,000 seeds](evidence/sharp-seeds.json) covered 20 per room, with a route ordering and a passage round trip per seed.
- [Assisted browser replay](evidence/bedside-sharp-live.json) completed the opening 20 locations and reached the next section. The [save check](evidence/sharp-checkpoints.json) exercised 3,488 previous checkpoints. [Regional logic](evidence/bedside-sharp-region.json) covered 1,000 seeded journeys and 5,000 returns.

## Repeat the checks

From `nested/`, run `python build.py`, `node test/grid.mjs`, `python test/stable-output.py` and `python test/portal-grid.py`. Set `CHROMIUM` if necessary. Use `python test/rebuild.py --source` to check two clean builds. The static model exports and the older full-release audit belong to the preceding visual pass.

For a matched comparison, keep the previous checkout separate. Build both revisions. Run `python test/tour.py sharp-old out shrink hall turn back little kitchen bed bath entry sitting study` in the earlier checkout and repeat with label `sharp-views` here. Replace `OLD` below with the path to that checkout’s `nested` directory. Use disposable copies when regenerating tracked checks.

```sh
python test/fixed-probe.py sharp-before OLD/game.html
python test/fixed-probe.py sharp-after game.html sharp-before
python test/fixed-probe.py sharp-repeat-before OLD/game.html sharp-before
python test/fixed-probe.py sharp-repeat-after game.html sharp-before
python test/rooms.py release10 0 500
python test/verify-sharpness.py OLD
```

The last command also checks the recorded input and game-logic evidence against both HTML hashes.