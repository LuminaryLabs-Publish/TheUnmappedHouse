# The Unmapped House · The house inside the dresser

[Play](https://luminarylabs-publish.github.io/TheUnmappedHouse/) · [Source and controls](README.md) · [Model](models/Nested-House.glb) · [Production history](spine.jsonl)

Walk toward the open doors of the bedroom dresser. The last half metre changes height and pace with distance. At 9.6% scale the passage runs 28 metres to a right turn, then six more into West Dormer. Press **T** before the bend to look back at the giant bedroom. You can walk all the way back.

The two homes share the same bedroom, bathroom, study, landing, kitchen, entry and sitting room plan. Their objects tell slightly different stories. The houses occupy slots 001 and 002 in the 500-room campaign. The internal doors are for exploration. The brass keyhole continues to 003.

| Dresser | Lantern hall | West Dormer |
| --- | --- | --- |
| ![At the threshold](captures/shrink.jpg) | ![Down the long hall](captures/hall.jpg) | ![The second bedroom](captures/west.jpg) |

## Ten complete passes

Each version ran through all 500 campaign definitions. The last five passes are the production reviews. The linked results describe logic runs. Visual checks and manual movement have separate evidence below. The [spine](spine.jsonl) preserves the expected problem, intended outcome, model edits, lesson and next priority for each pass.

| Pass | One-line report | Model changes |
| --- | --- | --- |
| [01](evidence/p01.json) · Shared shell | Built both houses and a continuous route in one scene, with 500 campaign definitions preserved. | home shell, bed, study, bath, kitchen, sofa, corner dresser, lantern passage, entry |
| [02](evidence/p02.json) · Passage | Cleared the pinch point and verified the whole return path through the hall and both bedroom thresholds. | jamb, corridor floorboards, return, door head, planter |
| [03](evidence/p03.json) · Furniture | Furnished both houses and checked the six adjoining spaces in NexusGL. | bedroom desk and chair, writing paper, flower, study shelves and pens, boots and coats, enamel kettle and stove, sink and taps, tea set, towels, side lamps, cushions |
| [04](evidence/p04.json) · Materials and light | Reworked warm pools, cool window bounce, textile folds, shadow footprints and the roof on both scales. | pendants, curtain poles, rings, bed headboard, quilt, window plant, roof, rug weave |
| [05](evidence/p05.json) · Exploration | Added collision-aware assisted walking around the bend and through the accessible floor from any chamber. | bedroom chair, desk, West jamb, door leaf, hinges, kitchen table collision |
| [06](evidence/p06.json) · P1 · Discovery | Added the missing cup discovery, hall acoustics and radiator assemblies. A fresh offline launch showed no entry text or markers. | tea stain and spoon, footboard, upholstery, lower drawers, radiators, hinge stops |
| [07](evidence/p07.json) · P2 · Controls | Added validated position saves. Verified partial withdrawal, hallway reload at the original coordinates, a stationary turn and portrait touch. | sash latches, corbels, door casings, hinge pins |
| [08](evidence/p08.json) · P3 · Campaign | Upgraded the 25 section collections and tactile clue tables. Rebuilt the folded paper edge after a geometry check caught a collapsed triangle. | desk feet, inlaid edges, letter and seal, relief labels, display pins, bed supports |
| [09](evidence/p09.json) · P4 · Resilience | Reduced the paired scene from 310,612 to 200,916 triangles by simplifying small hardware and sharing the window layers. | brass loops, curtain fittings, fine screws, ornamental rails, window layers, corner columns |
| [10](evidence/p10.json) · P5 · Delivery | Matched the pillow clue and key to West Dormer, corrected the soffit and both door panels, tested manual travel into 003 and reimported 3,556 mesh objects. | West key, pillows, moving lamp, keyhole rim, static review model, pitched soffit, panel motion, lantern chain, side table |

## Three audits

Each audit rebuilt the game in an empty directory, checked the same 15 production steps and replayed a separate campaign seed. Each reused the final browser evidence and the 10,000-seed run. The audit reports flag two open limits, detailed below.

- [**A1 · Geometry and continuous travel**](evidence/audit-A1.json) — Repaired the dresser soffit, moving panels and hall collision boundary. Rechecked both directions, 31 keyhole approaches and the return to full height. [Route](evidence/A1.json) · [Walkability](evidence/floor-A1.json)
- [**A2 · Campaign, interaction and recovery**](evidence/audit-A2.json) — Verified wrong answers, recovery, touch, all five acts, the ending and replay. Blender reopened all 3,556 mesh objects. [Route](evidence/A2.json) · [Walkability](evidence/floor-A2.json)
- [**A3 · Reproducible delivery and live parity**](evidence/audit-A3.json) — Rebuilt the published entry from clean inputs. Matched the live SHA-256 and reached June at Midnight in a fresh Pages session. [Route](evidence/A3.json) · [Walkability](evidence/floor-A3.json)

## What the checks establish

- [10,000 seeded cases](evidence/seeds.json) checked every route's 500 IDs, the shrink curve and bidirectional clearance through the nested passage. Each case also generated one room, giving 20 per room, 20 openings and 9,980 puzzle completions. The test repeated 345 cases for determinism.
- [Dresser scale](evidence/curve.json) passed 10,001 distance samples and 480 reversals across five simulated frame intervals. The production checkpoint reader restored seven positions including the sill, both sides of the bend and the solved West Dormer. These are controller simulations.
- [Movement](evidence/navigation.json) covered 274 walkable points in 14 spaces, 101 paths at different offsets and 31 approaches to the keyhole. [Keyboard controls](evidence/controls.json) covered withdrawal, a reload in the hall and the same WebGL context. [Touch controls](evidence/package.json) used a portrait browser viewport.
- [All 500 scene builders](evidence/geometry-release.json) ran in a browser harness. [26 campaign captures](evidence/sections.json) covered all 25 sections with zero WebGL errors. The [opening tour](evidence/release.json) used fixed camera positions and the in-game controller. [The keyhole close-up](captures/brass.jpg) shows room 003 through the opening.
- [Checkpoint migration](evidence/checkpoints.json) accepted 3,488 valid states and rejected 3,488 malformed ones. [The unmodified build](evidence/package.json) covered a wrong answer, restart, the last two rooms and replay. [Campaign comparison](evidence/atlas.json) retained the earlier room order and puzzle answers.
- [The GLB](models/Nested-House.glb) is a static inspection export of both houses and the connecting passage. [Blender 4.3.2](evidence/models.json) imported 3,556 mesh objects using 389 mesh and material combinations. Repeated objects share meshes. The full campaign uses the editable factories. Windows use layered scenery, with surface art, rain and interface elements drawn as textures or effects.
- [Live validation](evidence/live.json) used assisted walking on Pages through room 003 and compared the response bytes to the build. The full campaign checks ran locally. [Publication history](evidence/publication.json) records the three gameplay revisions before this report. The deployment workflow retained its original Git blob.

## Open measurements

Discovery was evaluated by inspecting sightlines and the initial absence of prompts. We have no independent first-time player observations. Chromium used SwiftShader. The triangle reduction in pass 9 compares two snapshots of the same view. Frame rate on physical desktop and mobile GPUs is unmeasured. The [external catalog check](evidence/baseline.json) read 14 manifests and matched 511 of 519 entries. Eight entries in an unused inference kit differed. The game builds from its embedded Monarch 0.0.7 source without a full external kit checkout.

## Reproduce

Run from the directory containing this report with Python 3 and Node 22 or newer. The audit replays its three routes and checks recorded browser evidence. See the [browser instructions](README.md) to capture fresh visuals.

```sh
python build.py
node test/navigation.mjs replay-navigation
node test/curve.mjs
node test/journey.mjs replay rain 1
node test/seeds.mjs
python test/audit.py
```

Gameplay revision [29d4287](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/commit/29d42873ab82314fa8447b311e11ca7b77f35bf6) · SHA-256 `ec9d5b266243c92c58c715c7e9e38110b115d74741d9c27e9d83a1fb9ad56c52`
