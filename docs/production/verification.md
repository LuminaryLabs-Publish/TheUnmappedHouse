# The Unmapped House · Release verification

> Historical record for the earlier renderer. See [the NexusGL release](nexusgl.md) for current evidence.


## What the player does

Nara finds a hole in a school map. A bedroom mirror shows a door behind her where there is only a wall. Selecting it teaches the player to follow impossible details. In the next scene a second object answers the first. Incorrect inspections preserve progress and offer observations. Five map fragments lead back to the family home. The last attic room opens a fresh cycle. There is no timer or death state.

The main campaign supports desktop pointer, keyboard and touch, in a fixed view. The notebook provides chapter text, clues, credits, motion reduction and volume. H can name both parts of the solution. The optional original prologue keeps its own local save and its nine-clue rules. This is a single-player interior game. It has no roaming avatar, combat, online synchronization or simulated exterior terrain. The external view is painted scenery. Physical constraints are static furnishing footprints, camera projection and picking.

## Production records

Each row supplements [the decision log](spine.jsonl). The resulting source and evidence are in the corresponding main commit. Recheck the entry, retained mechanics, local saves, ending and release destination whenever the affected code changes.

| Change | Main revision | Evidence and lesson |
|---|---|---|
| Frame and contract | 72f56c3 | Pin the engine branch and record the delta from the original game at 7255e27. |
| Bedroom logic | 7712739 | Reproduce a recorded Sequence receipt. Reject incorrect targets and duplicate input. |
| Bedroom scene | bf30fb4 | Load the actual stage, test wrong and correct clicks and reload. Keep the camera still so the player can read the room. |
| Scale | cfffca7 | Separate geometry plans, layer streams and state. Vary what each object can do without changing its anchor. |
| Integrated campaign | c97d2b2 | Keep the school save separate and the prologue reachable. |
| P1 | 7e024a8 | Repair school continuation and malformed campaign logs. Exercise input and both saves. |
| P2 | c832326 | Reuse GPU programs across room transitions. Build every mesh and review all five wall treatments. |
| P3 | 14fa72c | Preserve unlocked text and graduate from guided selection to spatial clues. Recheck all five boundaries. |
| P4 | 57c516a | Retain static painting, control levels and recover from WebGL context loss. |
| P5 distribution work | 35692c4 | Package the same source and both entry points as a standalone HTML file. |
| P5 reproducibility | 0e77593 | Verify each file against the release fingerprint and check pixels from both cue layers. |

See [browser results](browser.json) for distinct tests and revisions. The full P3 solution walk preceded the P4 graphics and recovery changes. The clean checkout exercise uses the retained P4 runtime. Deployment remains a separate check.

## Reproduction

The reference environment is sandbox Chromium with SwiftShader, Node 24, Three 0.180.0 and esbuild 0.25.12. The main release source is recorded in [release.json](release.json). The manifest covers all 22 runtime files plus the workflow. Later evidence-only commits leave its runtime hashes unchanged.

- Run `npm test`. [Seed evidence](seeds.json) samples 20 complete decks of 500 room seeds. The library of 1,500 recipes counts unique parameter tuples after removing serial IDs. The 250 rules are 10 visual motifs × 5 source locations × 5 destinations. Each seed runs twice, checks a distractor, solves the rule and rejects replay input. This is a logic and state test.
- Run `node test/geometry.mjs`. [Geometry evidence](geometry.json) measures generated mesh batches, finite bounds and the positions of every anchor. It omits GPU drawing and surface painting. The separately inspected scenes were 0, 40, 25, 101, 283, 316, 421 and 499. The gallery used seed prefix id plus the plan number at 800×450 and the bedroom was also checked at 1280×720.
- Start the game using `npm run serve`. Set GAME_URL to http://localhost:8080/ and CHROME to the Chromium binary, then run the Python Playwright tests in the test directory. Each one opens its own storage context.
- `controls.py` checks the three school scenes, their clues, continued progress, keyboard, notebook, 390×844 settings, seed changes and bad saves. `recovery.py` loses and restores the WebGL context and tests touch, volume, reduced motion and return to play.
- `anomalies.py` exercises all 250 combinations with still cues, checking the main door on the light layer and the other signals on the air layer. It checks presence of pixels and the matching action. Readability still needs human judgment.
- `chapters.py` loads one step before each milestone. It uses hints to follow each route and checks the unlocked fragments and the second map. `journey.py` drives the ordinary buttons through a full map, using a separate factory call as its solution key. It checks the center hit test, save, passage and next room on each iteration. It records browser errors. Its 800×450 viewport, software graphics, reduced motion, and automated actions are unsuitable for estimating human play time or production frame rates.
- Build with `node tools/offline.mjs The-Unmapped-House.html`. Run `node test/release.mjs The-Unmapped-House.html` to compare to the retained fingerprint. For a portable check, set GAME_URL to the file URL and run `recovery.py` again. Network access is unnecessary for that artifact.

## Public release

[Play the published game](https://luminarylabs-publish.github.io/TheUnmappedHouse/). Run `python test/pages.py` from a fresh checkout to compare the HTTPS root and each of the 22 public files with the retained release. Set GAME_URL to that public URL for the browser suites. See the public entry in [browser.json](browser.json) for the checkpoint boundary, environment, terminations and outcome. Both uninterrupted runs in the original register were local. The live checks covered 500 rooms across sessions.

## Remaining evidence

Physical mobile hardware, non-Chromium browsers, unaided players and human art-direction approval are outside the captured tests. Scene plans deliberately reuse the mirror, window and inspection positions. The campaign varies furnishing, composition, wall construction, atmosphere and clue, with recognizable repetition. Use the numbered [spine](spine.jsonl) for current publishing and audit status.
