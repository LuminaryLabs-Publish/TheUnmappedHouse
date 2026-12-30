# The Unmapped House | Light and scale

This record describes the earlier visual release. See [fixed resolution](SHARPNESS.md) for the current renderer and checks. Run the historical audit commands at [the original revision](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/tree/2ed7d19d10bc244212da7bd06772b57faf1b25b3/nested).

[Play the game](https://luminarylabs-publish.github.io/TheUnmappedHouse/) · [Production spine](spine.jsonl) · [Model changes](models/visual-ledger.jsonl) · [Review and audit register](evidence/visual-audits.json) · [Publication record](evidence/visual-release.json)

![Rain Bedroom with the cabinet door open](captures/visual-10/out.jpg)

Walk toward the open cabinet. Back away halfway, then go through it. Turn around inside the hall. The texture repeats, furniture feet, glow beneath the lamps and floor shadows should stay attached to their own houses.

[Approach](captures/visual-10/shrink.jpg) · [Hall](captures/visual-10/hall.jpg) · [Looking back](captures/visual-10/back.jpg) · [Corner](captures/visual-10/turn.jpg) · [West Dormer](captures/visual-10/little.jpg) · [Kitchen](captures/visual-10/kitchen.jpg) · [Bed](captures/visual-10/bed.jpg)

## Ten passes

| Pass | Change and result |
| --- | --- |
| [01](evidence/visual-01.json) | Moved the full game to the pinned 0.0.9 engine sources, with separate lighting at both scales and a shared material system. |
| [02](evidence/visual-02.json) | Mounted light sources inside the shades so the warm pools follow the furniture. |
| [03](evidence/visual-03.json) | Derived floor contacts from the supports and separated shadow updates for the two houses. |
| [04](evidence/visual-04.json) | Fitted the hinges, lamp trim and rail ends. The new shade ribs added extra draw calls. |
| [05](evidence/visual-05.json) | Joined the stitching, aligned plank seams and verified the direction and repeat distance of the grain. |
| [06](evidence/visual-06.json) | Filtered fine edges, reduced sparkling highlights and removed an extra pixel conversion. |
| [07](evidence/visual-07.json) | Separated sliding droplets from fixed glass marks. The reflections and tree tips respect reduced motion. |
| [08](evidence/visual-08.json) | Kept the moving lamp and lighting aligned during shrink and return. Checked 480 reversals. |
| [09](evidence/visual-09.json) | Culled out-of-view geometry and simplified distant reflections. The paired house remains expensive. |
| [10](evidence/visual-10.json) | Tuned satin highlights, rendered the atlas with full shading, reopened six model exports and replayed the public game. |

Passes 2–6 are the five production reviews. Pass 7 checks the release before the three audits in passes 8–10. The [register](evidence/visual-audits.json) checks 15 decisions per audit against the published game. The shipping runtime is [6b5c3c1](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/commit/6b5c3c1284bb0e07a40b0bbb7f6756c3d60df791).

## Material scale

The [factory](factories/fidelity.nexus) gives each repeating material a width and height in local metres. A face twice as long carries twice as many repeats. The smaller house uses its own local distances, even at 0.096 scale. A picture keeps its original image coordinates.

| Material | Repeat width × height |
| --- | --- |
| Oak | 1.28 × 0.32 m |
| Damask | 1.92 × 1.92 m |
| Runner | 1.54 × 0.904 m |

[1,008 measured faces](evidence/visual-10-uv.json) matched at both sizes. The maximum distance error was below one micrometre.

## Atlas and play checks

[001–100](captures/visual-001-100.jpg) · [101–200](captures/visual-101-200.jpg) · [201–300](captures/visual-201-300.jpg) · [301–400](captures/visual-301-400.jpg) · [401–500](captures/visual-401-500.jpg)

- [Room sweep](evidence/visual-rooms.json) covers all 500 entries in campaign order. Each entry has one 224 × 126 NexusGL readback plus material, transform and clearance checks. All 500 images differed and none were blank. Many rooms reuse architectural layouts. One camera per entry cannot establish the quality of every angle.
- [Route](evidence/visual-10-route.json) checks all 499 links, 25 sections and five acts in the game logic. [Seed coverage](evidence/visual-10-seeds.json) includes 20 samples per room, route order and a passage round trip for each of 10,000 seeds. [Regional checks](evidence/bedside-visual-10.json) exercise 10,000 state journeys through the first 20 locations.
- [Keyboard and reload](evidence/visual-10-controls.json) verifies approaching, reversing, entering the hall, reloading and looking back. [Checkpoint compatibility](evidence/visual-10-checkpoints.json) covers 3,488 previous saves. The [local](evidence/bedside-visual-local.json) and [hosted](evidence/bedside-visual-hosted.json) assisted browser replays took different orders through the 20-location opening. The rest of the atlas did not receive a manual playthrough.
- [Source and export checks](evidence/visual-rebuild.json) cover two independent HTML rebuilds and the six GLBs for the opening region. The game builds the rooms from editable factories. The GLBs are inspection copies.
- [Software performance](evidence/visual-10-isolated.json) remains a limitation. At 480 × 270, the median of the last seven frame intervals during each eight-frame turn was 343 ms in the opening and 116 ms at depth 10 on SwiftShader. These miss the 60/30 FPS goals. Sustained desktop and phone GPU performance remains unverified.

## Reproduce

Use Python 3, Node, Pillow, Python Playwright and Chromium. Run from this directory. Set `CHROMIUM` to the browser executable if needed. The [engine lock](engine.lock.json) pins the 0.0.9 development branch at `c4820cd95900`. Its upstream package still reports 0.0.8. The checked-in bundle is self-contained. To regenerate it, make esbuild 0.25.12 available to Node and run `node bundle-engine.cjs` before building.

```sh
python build.py
node --check test/logic.mjs
python test/rebuild.py
python test/release-audits.py
node test/density.mjs check-uv
node test/journey.mjs check-route autumn-window 1
node test/seeds.mjs 0 10000 check-seeds
node test/country.mjs 10000 check-region
python test/controls.py check-controls
python test/pilot.py check-local
python test/pilot.py check-hosted reverse small pages
python test/frameprobe.py check-isolated
```

To regenerate the atlas sheets, use a disposable checkout. These commands overwrite the room receipts. Repeating the readbacks can take several minutes on software graphics.

```sh
for start in 0 100 200 300 400
do
  python test/rooms.py release10 "$start" "$((start+100))"
done
python test/sheets.py
```

