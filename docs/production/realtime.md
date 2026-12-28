# The Unmapped House · Walkable rooms

[Play on Pages](https://luminarylabs-publish.github.io/TheUnmappedHouse/) · [Game source](https://github.com/LuminaryLabs-Publish/TheUnmappedHouse/commit/5152899c67010f58646c160f0e8cd7520ec98448) · [Production spine](realtime.jsonl) · [Runtime file digests](release.json)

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

## Review method

Each pass uses a fresh seed and two complementary checks. `test/course.mjs` runs the 500-room route through the factory and inspection state machine. It tests entry clearance, projected movement, wrong choices, serialized resumes, valid steps and an ignored duplicate after the passage opens. `test/review.py` plays the three school memories and exercises the bedroom, each act, the ending and the endless return through Chromium checkpoints. The separate `test/journey.py` traverses 500 rooms continuously. It uses the production route as an oracle, checks the on-screen button centers and rejects blank or repeated views. Automated solving does not measure human puzzle difficulty.
