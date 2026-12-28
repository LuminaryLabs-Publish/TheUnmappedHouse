# The Unmapped House · Historical fixed-view release

See the [real-time release](realtime.md) for current controls, test results and fingerprints.

[Play on Pages](https://luminarylabs-publish.github.io/TheUnmappedHouse/) · [Decisions and browser checks](nexusgl.jsonl) · [Release fingerprints](release.json) · [Traversals](nexusgl-browser.json)

## What changed

The same impossible reflection teaches the first action. The five-chapter journey, all 500 plans and the endless return use the original save and factory contracts. The artist can still change a finish or a light without moving an interaction. Both the house and the school now draw their 3D scenes through the NexusGL WebAssembly provider. The old renderer is removed. The school has a separate, scrollable notebook so it cannot cover the scene or intercept the inspection controls.

[Bedroom comparison](bedroom-comparison.jpg) shows the original above the migration, both at a 1280×720 browser viewport. [Campaign samples](contact.jpg) show room 2 and then each twentieth transition through room 501 on the crossing route. These are captured frames from the game.

## Evidence and limits

The authored geometry uses 21,360 to 45,104 triangles per room in the geometry suite, with up to 34 indexed meshes and 924 placed parts. The camera is fixed. Each scene is rasterized once per entry. Lighting uses directional shadows and material tints for the local lamps. Atmosphere and puzzle motion remain animated canvas overlays. Presentation is 1440×810 on larger windows and 800×450 on compact ones with guided half shading. The public build prepares one future room off the input thread. The direct path is used when workers are unavailable and for standalone play.

Warm bedroom renders took a median 677 ms for NexusGL versus 447 ms for the previous implementation across five timed renders per version at 960×540. A ready bitmap took 0.4 ms to apply in isolation. Generation time still matters on quick transitions. Rechecking during concurrent tests found a 615 ms wait when the requested image had not finished. These are CPU timings in sandbox Chromium, not frame rates or physical phone measurements. Compare the actual timestamps and the renderer agreement in the evidence. The tests enabled the sound control but do not measure subjective mix quality.

The campaign files first deployed in [b81f9e0](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/commit/b81f9e0fefed159c446b09ca053756eb898e2e0f). The final game files are from [ac5f372](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/commit/ac5f372bf76f056e59ea8d46b43245cc5f3ef06c), which repaired school layout. The two runs use identical campaign sources. Later evidence-only pushes leave the runtime and the existing workflow unchanged. The continuous runs exercise the 500 rooms at 800×450 with reduced motion and WebGL disabled. Each uses hit testing and the factory's puzzle path, rejects blank or repeated canvas samples and verifies entry into room 501. Each P and A record adds an independent checkpoint journey through the school, the bedroom, five chapters, home and another cycle. The checkpoint journeys are separate from the two uninterrupted traversals.

## Reproduction

Run Node 24 with esbuild 0.25.12, Python Playwright and Chromium. Use HTTPS or serve the project on localhost. Set GAME_URL to the full URL ending in a slash and CHROME to the executable if needed.

- Run `npm test`, then `node test/geometry.mjs` and `node test/continuity.mjs`.
- Run the Python tests in `test` individually. Use `python test/bedroom.py` to compare images, `python test/journey.py` for the full route and `python test/review.py P1` through P5 or A1 through A3 for the corresponding scenario. Set CAPTURES to a temporary output directory. The controls, recovery, anomalies and chapters scripts exercise independent regressions.
- Run `node tools/offline.mjs game.html` with a new output path, then `node test/release.mjs game.html` and `python test/pages.py`. For an offline check use a file URL with recovery.py. The historical release notes and earlier audits belong to the prior renderer.

## A1 · Original brief and authoring

The candidate for all rows is the runtime at ac5f372. [A1 in the spine](nexusgl.jsonl) covers the live desktop replay. [The runtime record](nexusgl-browser.json) supplies continuous coverage.

| Step | Decision and recheck |
|---|---|
| 01 Framework | Confirmed shared Master, strategy and tracker. Main and existing Pages are authorized. Workflows are protected. |
| 02 Kits | Matched 34 catalog entries at LuminaryLabs-Dev/LuminaryLabs 9cbe4e5. Used the engine's graphics kit at 7f5f012, checked its manifest and initialized ABI 2. |
| 03 Engine | Replayed the editable bedroom with test/room.mjs. The mesh builder supplies transforms, normals, UVs and indexed shapes. |
| 04 Spine | Recovered 011, 033, 140, 150, 199, 200, 201 and 203 routes. The migration log records the rejected native stall and softened Gaussian image. |
| 05 Definition | Confirmed one impossible feature reveals a passage. School clues, the first reflection, incorrect choices, sound state and notebook survive the change. |
| 06 Baseline | Compared 211784f to the live frame. Preserved fixed perspective and replaced both renderer entry points. The gallery and worker are new. |
| 07 Campaign | Corroborated the local crossing traversal with a different live seed, five chapter boundaries and the return to 501. |
| 08 Domains | Checked ten factory stages, placement, material sampling, visibility and controls. Effects and sound use the retained game layers. |
| 09 Plan | Bedroom validation preceded expansion. Reviewed 10,000 deterministic seeds, 2,500 anchors, 250 puzzle combinations and runtime proof. |
| 10 Execution | Confirmed staged main commits, numbered updates and an empty workflow diff. No other repository was changed. |
| 11 Integration | Rechecked projected controls against the rendered scene, incorrect actions, reload, clues and transitions at desktop size. |
| 12 Quality | Accepted guided shading over the blurrier comparison. The lamp and window treatment differs from the reference. The comparison preserves this difference. |
| 13 Reviews | Verified the P1 occlusion repair, P2 routes, P3 renderer comparison, P4 fallback and P5 keyboard evidence. |
| 14 Deployment | Rechecked 25 served file digests plus the root page. Replayed the revised school UI on the public site. |
| 15 Audits | Recorded these fourteen checks and the A1 result. Proceed to independent recovery without restarting P1. |

## A2 · Independent reconstruction

The candidate remains ac5f372. An isolated Git archive supplied the source and the old game supplied a partly solved room. [A2 in the spine](nexusgl.jsonl) records a separate live portrait journey.

| Step | Decision and recheck |
|---|---|
| 01 Framework | Confirmed the original grant and sandbox boundary. Recovery used a local archive, with no repository settings changes. |
| 02 Kits | Rechecked source pins in tools/vendor.sh and tools/nexusgl.mjs against the shared kit inventory. Rebuilt the browser provider byte-identically. |
| 03 Engine | Built a standalone copy from an isolated archive and replayed a recorded Sequence receipt. Embedded runtime and factory data reproduced the same package hash. |
| 04 Spine | Recovered the performance problem, discarded experiments and decision to keep one prepared frame. Reviewed the P1 correction and A1 results. |
| 05 Definition | Replayed nine school clues, made incorrect choices, used a hint and found the answering object. Kept the chapter text and memory system. |
| 06 Baseline | Imported a version 2 save generated by the previous release at depth 243 with one clue found. The same room ID, state and 38% volume were restored. |
| 07 Campaign | Solved the imported mirror and advanced to room 245. Rechecked mixed chapter positions with touch, home and the following cycle. |
| 08 Domains | Rebuilt all 500 mesh assemblies and projected every anchor. Quick replay checked layer isolation and 1,500 model recipes in the isolated archive. |
| 09 Plan | Rechecked the original bedroom comparison and the reasons for retaining the direct path. Package and route checks matched the plan. |
| 10 Execution | Verified a clean archive rather than depending on an existing checkout. The source build required no credentials or workflow edits. |
| 11 Integration | Recovered a simulated presentation loss and exercised touch and file navigation. Verified worker and direct canvas pixel agreement. |
| 12 Quality | Inspected narrow layouts, hints and tablet-sized school screens. The fixed view is letterboxed in portrait. Physical devices remain untested. |
| 13 Reviews | Rechecked fresh P5 storage, P4 missing-worker coverage and P1 through P3 results. No prior-renderer review was counted. |
| 14 Deployment | Matched the same game files after the evidence push. Verified controls at 390×844 in Chromium on Pages. |
| 15 Audits | Reconciled the first and second sets of decisions. Keep A3 focused on the public entry and final identity. |

## A3 · Public release

The runtime is ac5f372, also served from [6513355](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/actions/runs/52215391745). [Public traversal and file check](nexusgl-browser.json) and [the audit replay](nexusgl.jsonl) have different seeds and purposes.

| Step | Decision and recheck |
|---|---|
| 01 Framework | Confirmed the public destination belongs to the requested project. The work uses the existing main deployment. |
| 02 Kits | Checked that both public entry points use the same packaged provider. The catalog and authoring tools are not runtime downloads. |
| 03 Engine | The browser ran without WebGL. The bedroom test reported WASM, ABI 2, identical anchors and a changing framebuffer. |
| 04 Spine | Reconciled the original campaign record with this migration's separate ledger. The release test reads only the current P and A entries. |
| 05 Definition | Checked the published opening question, the mirror answer, notebook updates, homecoming and continued exploration. |
| 06 Baseline | Verified no old renderer import or affected workflow path. The school UI changed after cutover, while all campaign inputs retained their digests. |
| 07 Campaign | Confirmed all 500 rooms in a continuous public session, 500 distinct frame samples, no browser errors and the visible room 501 return. |
| 08 Domains | Rechecked source and destination effects, depth and shading, reduced motion, touch, keyboard, sound controls, volume and save continuity. |
| 09 Plan | Reconciled the baseline, implementation sequence, bedroom performance tradeoff, campaign checks and review order with the recorded plan. |
| 10 Execution | Matched checked-in assets and tools to main. Verified no difference under .github from the original 211784f tree. |
| 11 Integration | Replayed the public site with keyboard and motion, returning via reload and traversing all five gates. Repeated geometry and continuity checks. |
| 12 Quality | Inspected the campaign contact sheet and live captures. Kept the guided image and single-room lookahead. The measured CPU cost remains a limitation. |
| 13 Reviews | Verified P1 through P5 each has a separate route, observation, plan, decision and follow-up. Retained the failed compact-layout finding and retest. |
| 14 Deployment | Matched all 25 runtime file hashes and root index after the evidence deployment. Both continuous runs cover identical campaign code. |
| 15 Audits | Reconciled A1, A2 and these fourteen checks with the saved evidence. Closed three audits and five production passes without nesting. |
