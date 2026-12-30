# The Unmapped House

[Play The Bedside Country](https://luminarylabs-publish.github.io/TheUnmappedHouse/) · [Fixed resolution and timings](nested/SHARPNESS.md) · [Visual passes and 500 room views](nested/FIDELITY.md) · [Bedside source and reviews](nested/BEDSIDE.md) · [Source and controls](nested/README.md) · [Pass reports and audits](nested/REVIEW.md) · [Production record](nested/spine.jsonl) · [Earlier edition](classic.html)

Nara wakes to rain against the window. Inside a dresser in the corner, a row of lamps stretches farther than the house is wide. Walk closer. You can turn around at any time.

The active project spine is [.agent/the-unmapped-house-spine-v0.0.1.jsonl](.agent/the-unmapped-house-spine-v0.0.1.jsonl). The [production record](nested/spine.jsonl) keeps the detailed decisions and evidence for the current game.

The current standalone game uses Nexus (Monarch) Engine branch 0.0.9 at c4820cd95900 with NexusGL. Upstream package metadata still reads 0.0.8. See [the engine source lock](nested/engine.lock.json). To rebuild the standalone entry point, run `python nested/build.py` and copy `nested/game.html` to `index.html`. The following notes cover the previous edition.

## Earlier edition

[Play the previous edition](classic.html) · [Real-time 3D evidence](docs/production/realtime.md)

Nara finds a blank square on a school map. The only way home is to find what doesn't belong in each room. Select it and follow its response. On the first visit the mirror opens directly. Later, the clues get less explicit. Enter the open mirror to continue. Five fragments tell the story, and after the attic the house reshuffles indefinitely.

Use WASD to walk or strafe, drag to look around, and scroll to zoom. Arrow keys move and turn. Q and E tilt the view. Touch players can drag and hold the two movement buttons. C or the center button returns to the entrance. H restores the original view and gives a hint. N opens the notebook. R opens the new map form. Tab and Enter provide a complete seated route. The speaker enables ambient noise and echoes. Reduced motion is available in the notebook.

Run `npm run serve` and open http://localhost:8080/ in a browser with WebAssembly and Web Crypto. Use WebGL2 for the full lighting and movement path. On software graphics the game uses fewer pixels while moving and restores the detailed view at rest. The bundled WASM renderer also allows inspection and movement if WebGL2 is unavailable.

### Making a room

- The notebook links to the three original school scenes. Their separate local save is preserved.
- The ten stages in `factories/room.nexus` run through Nexus Engine (Monarch) Sequence. Edit the source plans in `src/monarch/catalog.js`, constrained anchors and named streams in `house.js`, geometry in `props.js` and `stage.js`, finishes in `textures.js`, and moving anomalies in `haunt.js`. Keep plan order stable for saved journeys.
- To restyle a room independently, use `await make(0,'evening',{tune:{paint:2,light:1}})` from the house module. Other stream names include shell, objects, interior, pattern, surface, weather, haunting and sound. Pass a rule number via `force` for isolated tests. The catalog contains parameterized recipes, not 1,500 exported mesh files.
- Use `src/monarch/plans.js` for the 25 structural sections, footprints, stepped side walls, ceilings and beams. Each family has 20 plans. The school in `architecture.js` uses a long arcade with repeated windows, lockers and thresholds. Its number of bays and cross-section vary. Entry points, camera and collision are in `navigation.js`. The .nexus architecture stage resolves the section before the other nine stages run.
- The two entries share `realtime.js`. Nexus Engine *(Monarch)* 0.0.7 owns the scene resources, frame transactions and draw commands. The game-local extension in `tools/nexusgl.mjs` sends the staged NexusGL packet to `gpu.js` for WebGL2 instancing, lighting and depth shadows. The built-in WASM path remains available. The engine repository is unchanged. UI, hint marks, dust and glows remain overlays.
- To reproduce the browser renderer with esbuild 0.25.12, set ENGINE to a clean engine checkout at 7f5f0125d267c2b42e067b9f914b9d0c8bec60b3 and run `node tools/nexusgl.mjs`. To also rebuild the original sequence, random and frame helpers, set CORE_ENGINE to ca2a2584b3d173b245a11101ecf7abd0c8fd968b and run `sh tools/vendor.sh` with esbuild on PATH. Keeping those helpers pinned preserves saved journeys.
- Run `npm test` under Node 24 for the 10,000 seed suite. With Python Playwright and Chromium installed and the server running, use `GAME_URL=http://localhost:8080/ python test/journey.py` for the browser traversal. Set CHROME to override the executable. An optional positional count limits the traversal.
- Run `node test/geometry.mjs` to build all rooms and project the targets without a graphics driver. Browser suites in `test` cover school-to-house continuity, settings, all anomaly combinations and every chapter boundary. Use the same GAME_URL and CHROME options as the journey test.
- For the two pilots, run `python test/spatial.py` with CAPTURES set to an existing directory. Run `python test/bedroom.py` for movement, reprojection, WebGL loss and recovery. Use `node test/course.mjs P1` and `python test/review.py P1` for a full logic route and browser checkpoints on its matching seed. The labels P1–P5 and A1–A3 identify the review profiles.
- With esbuild 0.25.12 installed, run `node tools/offline.mjs The-Unmapped-House.html` to embed the same campaign, school prologue, procedural art, license and factories in one file. Choose an unused output path. Open that file directly in a modern browser. Local save availability can vary by browser when opened as a file.
- See [production records](docs/production/realtime.jsonl) for checks, outcomes and publication status. A push to main triggers the existing Pages workflow. A successful deployment requires a configured Pages site.