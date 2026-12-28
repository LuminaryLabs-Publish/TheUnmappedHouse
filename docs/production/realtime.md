# The Unmapped House · Walkable rooms

[Play on Pages](https://luminarylabs-publish.github.io/TheUnmappedHouse/) · [Game source](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/commit/5152899c67010f58646c160f0e8cd7520ec98448) · [Production spine](realtime.jsonl) · [Runtime file digests](release.json) · [Browser results](realtime-browser.json) · [Room samples](room-samples.jpg)

![Bedroom and hallway, first at entry and then after walking and turning](real-time-views.jpg)

The left column shows the entrances. The right column shows a walk and a drag in the same room. These are game captures through the production controls using `test/look.py`. In the bedroom the camera moved 1.28 units left and 1.85 units toward the far wall. In the hallway it passed the first window. Both views settled back to 960×540 on a 1280×720 software desktop. The drag did not inspect anything.

## Player experience

Nara enters the bedroom, finds a passage in a reflection, and follows a school map home. Use WASD, drag to turn, scroll for a closer look, or use the on-screen arrows. C brings all five targets back into view. H gives the next hint. The first room teaches a single action. Later rooms can require two inspections of the same object or a second, different clue. N opens the notebook. The story resolves at 500. The next map begins at 501. A saved route still identifies the same plan.

## Construction and rendering

The ten original factory stages run in order. The architecture stage selects one of 25 structural families and a plan within it. Chamber plans use five wall footprints and four roof variants. School plans vary the number of bays and the ceiling and wall returns. The bedroom has a four-poster frame. The repeating hallway has actual depth, lockers and multiple rain windows. Both the house and the optional three school memories use a perspective camera.

The game supplies a local raster extension to the pinned NexusGL provider in Nexus Engine *(Monarch)* 0.0.7. The provider owns resource checks, WASM transaction staging and frame ordering. The WebGL2 extension groups indexed instances by geometry and texture, caches a directional shadow map per room and updates the camera and moving instances. Lighting, rain and the passage in the mirror are shader effects. The mirror uses a stylized passage effect. The UI and some clues, glow and dust use projected overlays. Collision uses architectural boundaries and conservative furniture footprints.

The camera controls and puzzle logic have independent tests. `test/geometry.mjs` removes seed changes, color and handedness from the structural comparison and holds corridor prop variants fixed. It found 500 different structural meshes across 25 shared families. This measures geometric differences. The 500 generated environments share landmarks, construction methods and furnishings. Full scenes span 9,204 to 91,536 submitted triangles. All 2,500 inspection centers projected inside the entry views.

## Measurement

The initial two-scene trial used a four-second W hold in Chromium with SwiftShader. The frame counter advanced at 21.42 bedroom and 27.94 hallway submissions per second. Browser animation callbacks ran near 60 per second. The submission counter is the relevant game-side measurement. A fence limits queued draws. Software movement uses 384×216 with reduced shading, then restores detail after 205 ms of stillness. Software idle redraws are throttled. Hardware WebGL2 can start at 1600×900 with adaptive resolution. There is no physical GPU, phone or sustained hardware frame-rate measurement here. With WebGL2 disabled the built-in WASM rasterizer retains navigation at a lower resolution.

The final public retest measured 22.56 bedroom and 41.91 hallway submissions per second during movement. Loading to the first room took 4.63 seconds on a fresh visit in the sandbox and 0.64 seconds for the subsequent hallway reload. Network delay and host load influence these measurements. All ten pilot targets were reachable at reset. The continuous local and public runs both solved 500 rooms, found 500 different frame samples and entered 501 without browser errors.

![Twelve gameplay frames from the two pilots and the reviews](room-samples.jpg)

## Review method

Each pass uses a fresh seed and two complementary checks. `test/course.mjs` runs the 500-room route through the factory and inspection state machine. It tests entry clearance, projected movement, wrong choices, serialized resumes, valid steps and an ignored duplicate after the passage opens. `test/review.py` plays the three school memories and exercises the bedroom, each act, the ending and the endless return through Chromium checkpoints. The separate `test/journey.py` traverses 500 rooms continuously. It uses the production route as an oracle, checks the on-screen button centers and rejects blank or repeated views. Automated solving does not measure human puzzle difficulty.

## A1 · Original player goal

| Step | Decision and evidence |
|---|---|
| 01 Framework | Confirmed the shared Master, strategy and tracker. The user authorized main in TheUnmappedHouse and the existing Pages destination. |
| 02 Kits | Matched the 34-entry Luminary kit catalog and the graphics-language-kit artifacts. The engine checkout stayed at 7f5f012. |
| 03 Engine | Compared the live bedroom to the pinned .nexus factory receipt. Inputs reproduce editable placements and the mirror response. |
| 04 Spine | Recovered Guides 011, 033, 140, 150, 199, 200, 201 and 203. The operational log preserves the pilot, rejected blank frame and correction. |
| 05 Definition | Walk, turn and uncover an impossible detail. The repeated windows in room 003 now line an actual corridor. The goal and clues survive the free camera. |
| 06 Repository | Compared 84ae39d and 5152899. The still worker is gone. The notebook, story, sound controls, persisted progress and separate school are retained. |
| 07 Campaign | Confirmed the five map leaves, 500 distinct route entries, deliberate false attempts and return. The first campaign sweep used WebGL2 on both local and public entries. |
| 08 Domains | Checked all ten .nexus stages, indexed instances, sound cues, projection, moving clues, collision and viewport recovery. |
| 09 Plan | Bedroom and school performance evidence preceded expansion. The verification includes 10,000 seeds and 2,500 projected centers. |
| 10 Execution | The renderer, architecture and controls were implemented and pushed. Compared main against the original workflow tree with no changes. |
| 11 Integration | The public 1280×720 run played the school and sampled each chapter with the current GPU surface. The notebook and focused reload passed. |
| 12 Quality | Accepted the lateral reveals, floor perspective and bay depth. Procedural families share a mirror and a set of interaction positions. |
| 13 Reviews | P1–P5 have distinct seeds. Each evidence record pairs 999 wrong inspections with 999 successful steps and a separate browser review. |
| 14 Deployment | All 28 public files and the root URL matched the 5152899 runtime. Main 93ef97c retained those same runtime bytes. |
| 15 Audits | Closed the first 15 checks. Carry the original saved puzzle and the weakest presentation path into the clean-build review. |

## A2 · Clean build and saved players

| Step | Decision and evidence |
|---|---|
| 01 Framework | Applied the same shared framework and branch scope to a clean sandbox archive of 93ef97c. No settings or publishing changes were needed. |
| 02 Kits | Rebuilt the renderer from a clean graphics-language-kit at 7f5f012. Its vendored output matched the repository byte for byte. |
| 03 Engine | Ran the factory reproduction and all geometry checks on the fresh archive. Offline bundling reproduced the distributed HTML digest. |
| 04 Spine | Recovered the 203 process and P1–P5 records, including the early blank library. Checked actual pixels again on a cold school load. |
| 05 Definition | At 390×844 the room, captions, notebook and touch controls stay separate. The stage is intentionally letterboxed in portrait. |
| 06 Repository | Recovered the older mid-clue state at room 244, solved the mirror and advanced to 245 at the original 38% volume. |
| 07 Campaign | The A2 seed covered all 500 rooms. The browser also checked 1, 42, 156, 248, 355, 500 and 501. The final pair was window then tall object. |
| 08 Domains | The WebGL2 touch run complemented the WebGL-disabled P4 run. The clean WASM recovery preserved volume, reduced motion, wrong choices and progress. |
| 09 Plan | Retested the normalised structure hash with the clean copy. The render range and 2,500 entry anchors reproduced. |
| 10 Execution | Compared the rebuilt provider and standalone files against the fingerprint manifest. No change to source or workflow was required. |
| 11 Integration | Fresh storage, migrated storage, school clue counts, all act transitions, notebook and sound state passed. |
| 12 Quality | Accepted the consistent framing and separated controls. The mobile viewport is emulated. Physical device and battery limits are untested. |
| 13 Reviews | Checked that the P4 fallback and P5 keyboard results retain the same source as the three earlier production decisions. |
| 14 Deployment | On Pages the final GPU module had digest 4809a6e6… and the continuous campaign yielded 500 unique frames followed by room 501. |
| 15 Audits | Reconciled all fifteen decisions with A1. Reopen deployment and returning-player recovery one final time. |

## A3 · Public release and return

| Step | Decision and evidence |
|---|---|
| 01 Framework | Recovered the shared documents, guide routing, approved repository, sandbox and workflow protections. Scope stayed inside the game repository. |
| 02 Kits | Compared the clean graphics-language-kit outputs with the vendored module. No unpinned external graphics library is loaded. |
| 03 Engine | The released GPU module hash matched both route runs. WebGL2 camera movement and context restoration also passed on Pages. |
| 04 Spine | The 203 log now links seed, evidence, decisions, reusable tests, known constraints and each review back to the selected runtime. |
| 05 Definition | Re-entered on the public URL, completed the school prologue, tested wrong choices, resumed the opening mirror and returned after the ending. |
| 06 Repository | Inspected source from the old still worker through the GPU fix. No workflow changes or unrelated branch changes. The optional prologue shares the renderer. |
| 07 Campaign | Crossing completed all 500 distinct rooms locally and on Pages. The A3 sequence independently reached the end and returned to a bedroom on a new map. |
| 08 Domains | The release checks cover all ten factory steps. Contact shadows, story, clues, room transforms, audio toggles, hints and inspection remained usable together. |
| 09 Plan | The final candidate cleared the pilot, deterministic route suite, normalized mesh checks, full browser runs, public recovery and content checks. |
| 10 Execution | The source, release tooling and evidence are versioned together on main. Numbered production updates accompanied the commits. |
| 11 Integration | On Pages a strafe moved the mirror center by 61 pixels. A turn, recenter and WebGL context loss restored the original sampled pixel hash and the mirror still opened. |
| 12 Quality | Accepted actual perspective and depth changes at both pilot sites. Retain the documented software resolution tradeoff, shared interaction layout and unmeasured hardware limits. |
| 13 Reviews | Confirmed five records, 2,500 production-route rooms, 4,995 correct steps, an equal number of wrong choices and five separate visual checkpoint sets. No partial retry counted. |
| 14 Deployment | Matched the public root and assets to the manifest. The published 500-room run read the fixed GPU digest, returned 500 unique frames, entered 501 and reported zero errors. |
| 15 Audits | Reviewed the fourteen checks above and the 30 A1 and A2 decisions. The three audits close at 45 checks. No further review cycle was started. |
