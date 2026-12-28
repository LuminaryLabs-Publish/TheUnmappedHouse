# The Unmapped House

[Play The Unmapped House on GitHub Pages](https://luminarylabs-publish.github.io/TheUnmappedHouse/) · [Release checks](docs/production/audits.md)

Nara finds a blank square on a school map. The only way home is to find what doesn't belong in each room. Select it and follow its response. On the first visit the mirror opens directly. Later, the clues get less explicit. Enter the open mirror to continue. Five fragments tell the story, and after the attic the house reshuffles indefinitely.

Run `npm run serve` and open http://localhost:8080/ with WebGL 2 enabled. No asset downloads or compilation are necessary. Select the light bulb or press H for a hint. Press N for your notebook, or R to enter a new seed. Use Tab and Enter to play without a pointer. The speaker enables ambient noise and echoes. Reduced motion is available in the notebook.

- The notebook links to the three original school scenes. Their separate local save is preserved.
- The ten stages in `factories/room.nexus` run through Nexus Engine (Monarch) Sequence. Edit the source plans in `src/monarch/catalog.js`, constrained anchors and named streams in `house.js`, geometry in `props.js` and `stage.js`, finishes in `textures.js`, and moving anomalies in `haunt.js`. Keep plan order stable for saved journeys.
- To restyle a room independently, use `await make(0,'evening',{tune:{paint:2,light:1}})` from the house module. Other stream names include shell, objects, interior, pattern, surface, weather, haunting and sound. Pass a rule number via `force` for isolated tests. The catalog contains parameterized recipes, not 1,500 exported mesh files.
- The runtime sources come from the NexusEngine 0.0.7 branch pinned in `tools/vendor.sh`. Its package manifest says 0.0.5. The native frame session dispatches a local Three.js renderer. Regenerate using the pinned checkout, Three 0.180.0 and esbuild 0.25.12. Both licenses ship under `src/vendor`.
- Run `npm test` under Node 24 for the 10,000 seed suite. With Python Playwright and Chromium installed and the server running, use `GAME_URL=http://localhost:8080/ python test/journey.py` for the browser traversal. Set CHROME to override the executable. An optional positional count limits the traversal.
- Run `node test/geometry.mjs` to build all rooms and project the targets without a graphics driver. Browser suites in `test` cover school-to-house continuity, settings, all anomaly combinations and every chapter boundary. Use the same GAME_URL and CHROME options as the journey test.
- With esbuild 0.25.12 installed, run `node tools/offline.mjs The-Unmapped-House.html` to embed the same campaign, school prologue, procedural art, licenses and factories in one file. Choose an unused output path. Open that file directly in a WebGL 2 browser. Local save availability can vary by browser when opened as a file.
- See [production records](docs/production/spine.jsonl) for checks, outcomes and publication status. A push to main triggers the existing Pages workflow. A successful deployment requires a configured Pages site.
