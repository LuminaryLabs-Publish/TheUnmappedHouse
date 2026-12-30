# The house inside the dresser

Run `python build.py` with Python 3. Open `game.html` in a WebGL 2 browser. The root entry point is an identical standalone copy. No network requests or package installation are needed to play. `classic.html` at repository root preserves the previous edition.

WASD walks. Drag or use the arrows to look. T turns around. Use the notebook to enable hints, sound captions, object markers, alternate keys or assisted walking. With assistance on, G or a double tap follows the accessible route once available. The physical crossing remains walkable in either direction. The puzzle in West Dormer leads to the rest of the 500-room story. The school prologue is also available via #school.

[Fixed rendering, timings and checks](SHARPNESS.md) · [Display code](display.js) · [WebGL code](raster.js)

## Authoring

The nine editable recipes live under `factories/`. The pinned Monarch 0.0.9 branch runtime in `engine.js` is the Hearth source foundation. `build.py` assembles the game, shader stages, interaction logic and object factories. Source models are authored in metres in `home.js`, `objects.js`, `path.js`, `art.py` and the campaign builders. They become indexed NexusGL meshes at runtime. Both homes share geometry, one continuous camera and separate story states.

## Checks

Build first. Use Node 22+ for `node test/navigation.mjs` and `node test/journey.mjs repeat rain 1`. The latter runs the entire first campaign, including wrong answers and restoration checks. Browser scripts require Python Playwright with Chromium. Set CHROMIUM to a Chromium executable. Use `python test/tour.py check`, `python test/run.py 3 opening`, `python test/geometry.py repeat 500` and `python test/gallery.py gallery`. The tour uses an instrumented copy for fixed viewpoints and controller inputs. The story runner and gallery open the standalone game directly.

Pass notes and model revisions are in `spine.jsonl`. Evidence is versioned by the SHA-256 of each candidate. A state-machine run is separate from a rendering check.
